<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Models\WorkOrder;
use App\Models\ZoomBooking;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics based on user role
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $data = [];

        // Statistics for all roles
        if ($user->hasRole('pegawai')) {
            $data['my_tickets'] = $this->getPegawaiStats($user->id);
        }

        if ($user->hasRole('teknisi')) {
            $data['technician_stats'] = $this->getTeknisiStats($user->id);
        }

        if ($user->hasRole('admin_layanan')) {
            $data['admin_layanan_stats'] = $this->getAdminLayananStats();
        }

        if ($user->hasRole('admin_penyedia')) {
            $data['admin_penyedia_stats'] = $this->getAdminPenyediaStats();
        }

        if ($user->hasRole('super_admin')) {
            $data['super_admin_stats'] = $this->getSuperAdminStats();
        }

        // Common stats for all
        $data['general_stats'] = $this->getGeneralStats();

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    /**
     * Pegawai statistics
     */
    protected function getPegawaiStats(int $userId): array
    {
        return [
            'total_tickets' => Ticket::where('requester_id', $userId)->count(),
            'pending_tickets' => Ticket::where('requester_id', $userId)
                ->whereIn('status', ['submitted', 'assigned', 'in_progress', 'waiting_wo'])
                ->count(),
            'resolved_tickets' => Ticket::where('requester_id', $userId)
                ->where('status', 'resolved')
                ->count(),
            'zoom_bookings' => ZoomBooking::where('requester_id', $userId)->count(),
            'pending_zoom' => ZoomBooking::where('requester_id', $userId)
                ->where('status', 'pending')
                ->count(),
        ];
    }

    /**
     * Teknisi statistics
     */
    protected function getTeknisiStats(int $userId): array
    {
        return [
            'assigned_tickets' => Ticket::where('assignee_id', $userId)
                ->whereIn('status', ['assigned', 'in_progress', 'waiting_wo'])
                ->count(),
            'completed_tickets' => Ticket::where('assignee_id', $userId)
                ->whereIn('status', ['resolved', 'closed'])
                ->count(),
            'total_assigned' => Ticket::where('assignee_id', $userId)->count(),
        ];
    }

    /**
     * Admin Layanan statistics
     */
    protected function getAdminLayananStats(): array
    {
        return [
            'new_tickets' => Ticket::status('submitted')->count(),
            'assigned_tickets' => Ticket::status('assigned')->count(),
            'in_progress_tickets' => Ticket::status('in_progress')->count(),
            'waiting_wo_tickets' => Ticket::status('waiting_wo')->count(),
            'pending_zoom' => ZoomBooking::pending()->count(),
            'total_tickets' => Ticket::count(),
        ];
    }

    /**
     * Admin Penyedia statistics
     */
    protected function getAdminPenyediaStats(): array
    {
        return [
            'pending_wo' => WorkOrder::status('requested')->count(),
            'in_procurement' => WorkOrder::status('in_procurement')->count(),
            'completed_wo' => WorkOrder::whereIn('status', ['delivered', 'completed'])->count(),
            'total_wo' => WorkOrder::count(),
            'by_type' => [
                'sparepart' => WorkOrder::type('sparepart')->count(),
                'vendor' => WorkOrder::type('vendor')->count(),
                'license' => WorkOrder::type('license')->count(),
            ],
        ];
    }

    /**
     * Super Admin statistics
     */
    protected function getSuperAdminStats(): array
    {
        return [
            'total_users' => User::count(),
            'active_users' => User::where('status', 'active')->count(),
            'suspended_users' => User::where('status', 'suspended')->count(),
            'users_by_role' => DB::table('user_roles')
                ->join('roles', 'user_roles.role_id', '=', 'roles.id')
                ->select('roles.name', DB::raw('count(*) as count'))
                ->groupBy('roles.name')
                ->get(),
        ];
    }

    /**
     * General statistics
     */
    protected function getGeneralStats(): array
    {
        return [
            'tickets_by_status' => [
                'submitted' => Ticket::status('submitted')->count(),
                'assigned' => Ticket::status('assigned')->count(),
                'in_progress' => Ticket::status('in_progress')->count(),
                'waiting_wo' => Ticket::status('waiting_wo')->count(),
                'resolved' => Ticket::status('resolved')->count(),
                'closed' => Ticket::status('closed')->count(),
                'unrepairable' => Ticket::status('unrepairable')->count(),
            ],
            'tickets_by_type' => [
                'repair' => Ticket::repair()->count(),
                'zoom' => Ticket::zoom()->count(),
            ],
        ];
    }

    /**
     * Get recent activities
     */
    public function recentActivities(Request $request): JsonResponse
    {
        $user = $request->user();
        
        $activities = [];

        // Recent tickets
        $recentTickets = Ticket::with(['requester', 'assignee'])
            ->when($user->hasRole('pegawai'), fn($q) => $q->where('requester_id', $user->id))
            ->when($user->hasRole('teknisi'), fn($q) => $q->where('assignee_id', $user->id))
            ->latest()
            ->limit(5)
            ->get();

        foreach ($recentTickets as $ticket) {
            $activities[] = [
                'type' => 'ticket',
                'action' => 'created',
                'ticket_code' => $ticket->code,
                'status' => $ticket->status,
                'created_at' => $ticket->created_at,
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $activities,
        ]);
    }
}
