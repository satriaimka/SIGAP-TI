<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreTicketRepairRequest;
use App\Http\Requests\StoreTicketZoomRequest;
use App\Http\Requests\AssignTicketRequest;
use App\Http\Requests\UpdateTicketRequest;
use App\Http\Requests\StoreAttachmentRequest;
use App\Http\Resources\TicketResource;
use App\Http\Resources\TicketAttachmentResource;
use App\Models\TicketAttachment;
use App\Models\Ticket;
use App\Services\TicketService;
use App\Services\NotificationService;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class TicketController extends Controller
{
    protected TicketService $ticketService;
    protected NotificationService $notificationService;
    protected AuditService $auditService;

    public function __construct(
        TicketService $ticketService,
        NotificationService $notificationService,
        AuditService $auditService
    ) {
        $this->ticketService = $ticketService;
        $this->notificationService = $notificationService;
        $this->auditService = $auditService;
    }

    /**
     * Get all tickets with filters
     */
    public function index(Request $request): JsonResponse
    {
        $query = Ticket::with(['requester', 'assignee', 'asset', 'diagnosis', 'zoomBooking']);

        // Filter by type
        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by requester (for pegawai to see their own tickets)
        if ($request->has('my_tickets') && $request->my_tickets) {
            $query->where('requester_id', $request->user()->id);
        }

        // Filter by assignee (for teknisi to see assigned tickets)
        if ($request->has('assigned_to_me') && $request->assigned_to_me) {
            $query->where('assignee_id', $request->user()->id);
        }

        $tickets = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => TicketResource::collection($tickets),
            'meta' => [
                'current_page' => $tickets->currentPage(),
                'total' => $tickets->total(),
                'per_page' => $tickets->perPage(),
            ],
        ]);
    }

    /**
     * Create repair ticket
     */
    public function storeRepair(StoreTicketRepairRequest $request): JsonResponse
    {
        $ticket = $this->ticketService->createRepairTicket(
            $request->validated(),
            $request->user()->id
        );

        // Log & notify
        $this->auditService->logTicketCreated($request->user()->id, $ticket);
        $this->notificationService->notifyTicketCreated($ticket);

        return response()->json([
            'success' => true,
            'message' => 'Tiket perbaikan berhasil dibuat',
            'data' => new TicketResource($ticket),
        ], 201);
    }

    /**
     * Create zoom booking ticket
     */
    public function storeZoom(StoreTicketZoomRequest $request): JsonResponse
    {
        $ticket = $this->ticketService->createZoomTicket(
            $request->validated(),
            $request->user()->id
        );

        // Log & notify
        $this->auditService->logTicketCreated($request->user()->id, $ticket);
        $this->notificationService->notifyTicketCreated($ticket);

        return response()->json([
            'success' => true,
            'message' => 'Tiket booking Zoom berhasil dibuat',
            'data' => new TicketResource($ticket),
        ], 201);
    }

    /**
     * Show ticket detail
     */
    public function show(Ticket $ticket): JsonResponse
    {
        $ticket->load([
            'requester', 
            'assignee', 
            'providerAdmin',
            'asset', 
            'attachments.uploader', 
            'diagnosis.technician', 
            'comments.user',
            'workOrders.spareparts',
            'zoomBooking.zoomAccount'
        ]);

        return response()->json([
            'success' => true,
            'data' => new TicketResource($ticket),
        ]);
    }

    /**
     * Assign ticket to technician (Admin Layanan only)
     */
    public function assign(AssignTicketRequest $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->type !== 'repair') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya tiket perbaikan yang bisa di-assign ke teknisi',
            ], 400);
        }

        $ticket = $this->ticketService->assignTicket($ticket, $request->assignee_id);

        // Log & notify
        $this->auditService->logTicketAssigned($request->user()->id, $ticket, $ticket->assignee);
        $this->notificationService->notifyTicketAssigned($ticket);

        return response()->json([
            'success' => true,
            'message' => 'Tiket berhasil ditugaskan',
            'data' => new TicketResource($ticket),
        ]);
    }

    /**
     * Get recommended technician
     */
    public function recommendedTechnician(): JsonResponse
    {
        $technician = $this->ticketService->getRecommendedTechnician();

        return response()->json([
            'success' => true,
            'data' => $technician,
        ]);
    }

    /**
     * Close ticket (Admin Layanan only)
     */
    public function close(Ticket $ticket): JsonResponse
    {
        $ticket->update([
            'status' => 'closed',
            'closed_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tiket berhasil ditutup',
            'data' => new TicketResource($ticket),
        ]);
    }

    /**
     * Get ticket statistics
     */
    public function statistics(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $hasRole = $request->user()->hasRole('pegawai');

        $stats = [
            'total' => Ticket::when($hasRole, fn($q) => $q->where('requester_id', $userId))->count(),
            'submitted' => Ticket::status('submitted')->when($hasRole, fn($q) => $q->where('requester_id', $userId))->count(),
            'in_progress' => Ticket::whereIn('status', ['assigned', 'in_progress'])->when($hasRole, fn($q) => $q->where('requester_id', $userId))->count(),
            'waiting_wo' => Ticket::status('waiting_wo')->when($hasRole, fn($q) => $q->where('requester_id', $userId))->count(),
            'resolved' => Ticket::status('resolved')->when($hasRole, fn($q) => $q->where('requester_id', $userId))->count(),
            'closed' => Ticket::status('closed')->when($hasRole, fn($q) => $q->where('requester_id', $userId))->count(),
            'unrepairable' => Ticket::status('unrepairable')->when($hasRole, fn($q) => $q->where('requester_id', $userId))->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }

    /**
     * Update ticket (only by requester before assigned)
     */
    public function update(UpdateTicketRequest $request, Ticket $ticket): JsonResponse
    {
        // Only requester can update, and only if not yet assigned
        if ($ticket->requester_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses untuk mengupdate tiket ini',
            ], 403);
        }

        if ($ticket->status !== 'submitted') {
            return response()->json([
                'success' => false,
                'message' => 'Tiket hanya bisa diupdate sebelum ditugaskan',
            ], 400);
        }

        if ($request->has('description')) {
            $ticket->update(['description' => $request->description]);
        }

        // Handle new attachments
        if ($request->hasFile('attachments')) {
            foreach ($request->file('attachments') as $file) {
                $path = $file->store('ticket-attachments', 'public');
                
                TicketAttachment::create([
                    'ticket_id' => $ticket->id,
                    'file_path' => $path,
                    'file_name' => $file->getClientOriginalName(),
                    'file_type' => $file->getClientMimeType(),
                    'file_size' => $file->getSize(),
                    'uploaded_by' => $request->user()->id,
                ]);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Tiket berhasil diupdate',
            'data' => new TicketResource($ticket->load('attachments')),
        ]);
    }

    /**
     * Cancel ticket (only by requester before assigned)
     */
    public function cancel(Request $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->requester_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses untuk membatalkan tiket ini',
            ], 403);
        }

        if (!in_array($ticket->status, ['submitted', 'assigned'])) {
            return response()->json([
                'success' => false,
                'message' => 'Tiket tidak bisa dibatalkan pada status ini',
            ], 400);
        }

        $ticket->update(['status' => 'closed']);

        $this->auditService->log(
            $request->user()->id,
            'ticket_cancelled',
            'Ticket',
            $ticket->id,
            "Ticket {$ticket->code} cancelled by requester"
        );

        return response()->json([
            'success' => true,
            'message' => 'Tiket berhasil dibatalkan',
            'data' => new TicketResource($ticket),
        ]);
    }

    /**
     * Add attachments to existing ticket
     */
    public function addAttachments(StoreAttachmentRequest $request, Ticket $ticket): JsonResponse
    {
        $attachments = [];

        foreach ($request->file('attachments') as $file) {
            $path = $file->store('ticket-attachments', 'public');
            
            $attachment = TicketAttachment::create([
                'ticket_id' => $ticket->id,
                'file_path' => $path,
                'file_name' => $file->getClientOriginalName(),
                'file_type' => $file->getClientMimeType(),
                'file_size' => $file->getSize(),
                'uploaded_by' => $request->user()->id,
            ]);

            $attachments[] = $attachment;
        }

        return response()->json([
            'success' => true,
            'message' => 'Lampiran berhasil ditambahkan',
            'data' => TicketAttachmentResource::collection($attachments),
        ], 201);
    }

    /**
     * Delete attachment
     */
    public function deleteAttachment(Request $request, Ticket $ticket, TicketAttachment $attachment): JsonResponse
    {
        if ($attachment->ticket_id !== $ticket->id) {
            return response()->json([
                'success' => false,
                'message' => 'Attachment tidak ditemukan pada tiket ini',
            ], 404);
        }

        // Only uploader or admin can delete
        if ($attachment->uploaded_by !== $request->user()->id && 
            !$request->user()->hasAnyRole(['admin_layanan', 'super_admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        // Delete file from storage
        if (Storage::disk('public')->exists($attachment->file_path)) {
            Storage::disk('public')->delete($attachment->file_path);
        }

        $attachment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Lampiran berhasil dihapus',
        ]);
    }

    /**
     * Download attachment
     */
    public function downloadAttachment(Ticket $ticket, TicketAttachment $attachment)
    {
        if ($attachment->ticket_id !== $ticket->id) {
            return response()->json([
                'success' => false,
                'message' => 'Attachment tidak ditemukan',
            ], 404);
        }

        if (!Storage::disk('public')->exists($attachment->file_path)) {
            return response()->json([
                'success' => false,
                'message' => 'File tidak ditemukan di server',
            ], 404);
        }

        return Storage::disk('public')->download($attachment->file_path, $attachment->file_name);
    }
}
