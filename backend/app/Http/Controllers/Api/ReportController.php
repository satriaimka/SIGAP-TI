<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Ticket;
use App\Models\WorkOrder;
use App\Models\ZoomBooking;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /**
     * Get ticket report with filters
     */
    public function tickets(Request $request): JsonResponse
    {
        $query = Ticket::with(['requester', 'assignee', 'asset']);

        // Filters
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }

        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        if ($request->has('assignee_id')) {
            $query->where('assignee_id', $request->assignee_id);
        }

        $tickets = $query->get();

        return response()->json([
            'success' => true,
            'data' => $tickets,
            'summary' => [
                'total' => $tickets->count(),
                'by_status' => $tickets->groupBy('status')->map->count(),
                'by_type' => $tickets->groupBy('type')->map->count(),
                'avg_completion_days' => $tickets->where('closed_at', '!=', null)
                    ->map(fn($t) => $t->created_at->diffInDays($t->closed_at))
                    ->avg(),
            ],
        ]);
    }

    /**
     * Get work order report
     */
    public function workOrders(Request $request): JsonResponse
    {
        $query = WorkOrder::with(['ticket', 'spareparts']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        if ($request->has('from_date')) {
            $query->whereDate('created_at', '>=', $request->from_date);
        }

        if ($request->has('to_date')) {
            $query->whereDate('created_at', '<=', $request->to_date);
        }

        $workOrders = $query->get();

        // Calculate total cost from spareparts
        $totalCost = 0;
        foreach ($workOrders as $wo) {
            $totalCost += $wo->spareparts->sum(function($sp) {
                return $sp->quantity * $sp->unit_price;
            });
        }

        return response()->json([
            'success' => true,
            'data' => $workOrders,
            'summary' => [
                'total' => $workOrders->count(),
                'by_status' => $workOrders->groupBy('status')->map->count(),
                'by_type' => $workOrders->groupBy('type')->map->count(),
                'total_cost' => $totalCost,
            ],
        ]);
    }

    /**
     * Get technician performance report
     */
    public function technicianPerformance(Request $request): JsonResponse
    {
        $fromDate = $request->get('from_date', now()->startOfMonth());
        $toDate = $request->get('to_date', now()->endOfMonth());

        $technicians = DB::table('users')
            ->join('user_roles', 'users.id', '=', 'user_roles.user_id')
            ->join('roles', 'user_roles.role_id', '=', 'roles.id')
            ->where('roles.name', 'teknisi')
            ->where('users.status', 'active')
            ->select('users.id', 'users.name')
            ->get();

        $performance = [];

        foreach ($technicians as $tech) {
            $tickets = Ticket::where('assignee_id', $tech->id)
                ->whereDate('created_at', '>=', $fromDate)
                ->whereDate('created_at', '<=', $toDate)
                ->get();

            $performance[] = [
                'technician_id' => $tech->id,
                'technician_name' => $tech->name,
                'total_tickets' => $tickets->count(),
                'completed' => $tickets->whereIn('status', ['resolved', 'closed'])->count(),
                'in_progress' => $tickets->whereIn('status', ['assigned', 'in_progress', 'waiting_wo'])->count(),
                'avg_completion_days' => $tickets->where('closed_at', '!=', null)
                    ->map(fn($t) => $t->created_at->diffInDays($t->closed_at))
                    ->avg() ?? 0,
            ];
        }

        return response()->json([
            'success' => true,
            'data' => $performance,
            'period' => [
                'from' => $fromDate,
                'to' => $toDate,
            ],
        ]);
    }

    /**
     * Get zoom booking report
     */
    public function zoomBookings(Request $request): JsonResponse
    {
        $query = ZoomBooking::with(['requester', 'zoomAccount']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('from_date')) {
            $query->whereDate('start_at', '>=', $request->from_date);
        }

        if ($request->has('to_date')) {
            $query->whereDate('start_at', '<=', $request->to_date);
        }

        $bookings = $query->get();

        return response()->json([
            'success' => true,
            'data' => $bookings,
            'summary' => [
                'total' => $bookings->count(),
                'by_status' => $bookings->groupBy('status')->map->count(),
                'total_participants' => $bookings->sum('participants_count'),
                'total_hours' => $bookings->map(fn($b) => 
                    \Carbon\Carbon::parse($b->start_at)->diffInHours($b->end_at)
                )->sum(),
            ],
        ]);
    }

    /**
     * Export tickets to Excel (placeholder)
     */
    public function exportTickets(Request $request): JsonResponse
    {
        // TODO: Implement Excel export using maatwebsite/excel
        
        return response()->json([
            'success' => true,
            'message' => 'Export akan diproses. File akan dikirim ke email Anda.',
        ]);
    }

    /**
     * Get dashboard summary for period
     */
    public function summary(Request $request): JsonResponse
    {
        $fromDate = $request->get('from_date', now()->startOfMonth());
        $toDate = $request->get('to_date', now());

        $summary = [
            'tickets' => [
                'total' => Ticket::whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->count(),
                'repair' => Ticket::repair()
                    ->whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->count(),
                'zoom' => Ticket::zoom()
                    ->whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->count(),
                'completed' => Ticket::whereIn('status', ['resolved', 'closed'])
                    ->whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->count(),
            ],
            'work_orders' => [
                'total' => WorkOrder::whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->count(),
                'completed' => WorkOrder::where('status', 'completed')
                    ->whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->count(),
                'total_cost' => WorkOrder::with('spareparts')
                    ->whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->get()
                    ->sum(function($wo) {
                        return $wo->spareparts->sum(function($sp) {
                            return $sp->quantity * $sp->unit_price;
                        });
                    }),
            ],
            'zoom_bookings' => [
                'total' => ZoomBooking::whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->count(),
                'approved' => ZoomBooking::approved()
                    ->whereDate('created_at', '>=', $fromDate)
                    ->whereDate('created_at', '<=', $toDate)
                    ->count(),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $summary,
            'period' => [
                'from' => $fromDate,
                'to' => $toDate,
            ],
        ]);
    }
}
