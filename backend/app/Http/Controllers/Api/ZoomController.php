<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ApproveZoomRequest;
use App\Http\Requests\RejectZoomRequest;
use App\Http\Resources\ZoomBookingResource;
use App\Http\Resources\ZoomAccountResource;
use App\Models\ZoomBooking;
use App\Models\ZoomAccount;
use App\Services\ZoomBookingService;
use App\Services\NotificationService;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ZoomController extends Controller
{
    protected ZoomBookingService $zoomService;
    protected NotificationService $notificationService;
    protected AuditService $auditService;

    public function __construct(
        ZoomBookingService $zoomService,
        NotificationService $notificationService,
        AuditService $auditService
    ) {
        $this->zoomService = $zoomService;
        $this->notificationService = $notificationService;
        $this->auditService = $auditService;
    }

    /**
     * Get all zoom bookings
     */
    public function index(Request $request): JsonResponse
    {
        $query = ZoomBooking::with(['requester', 'zoomAccount', 'ticket']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // For pegawai, show only their bookings
        if ($request->user()->hasRole('pegawai') && !$request->user()->hasAnyRole(['admin_layanan', 'super_admin'])) {
            $query->where('requester_id', $request->user()->id);
        }

        $bookings = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => ZoomBookingResource::collection($bookings),
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'total' => $bookings->total(),
                'per_page' => $bookings->perPage(),
            ],
        ]);
    }

    /**
     * Show zoom booking detail
     */
    public function show(ZoomBooking $booking): JsonResponse
    {
        $booking->load(['requester', 'zoomAccount', 'ticket']);

        return response()->json([
            'success' => true,
            'data' => new ZoomBookingResource($booking),
        ]);
    }

    /**
     * Approve zoom booking (Admin Layanan only)
     */
    public function approve(ApproveZoomRequest $request, ZoomBooking $booking): JsonResponse
    {
        if ($booking->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya booking dengan status pending yang bisa disetujui',
            ], 400);
        }

        $booking = $this->zoomService->approveBooking($booking, $request->validated());

        // Log & notify
        $this->auditService->logZoomApproved($request->user()->id, $booking);
        $this->notificationService->notifyZoomApproved($booking);

        return response()->json([
            'success' => true,
            'message' => 'Booking Zoom berhasil disetujui',
            'data' => new ZoomBookingResource($booking),
        ]);
    }

    /**
     * Reject zoom booking (Admin Layanan only)
     */
    public function reject(RejectZoomRequest $request, ZoomBooking $booking): JsonResponse
    {
        if ($booking->status !== 'pending') {
            return response()->json([
                'success' => false,
                'message' => 'Hanya booking dengan status pending yang bisa ditolak',
            ], 400);
        }

        $booking = $this->zoomService->rejectBooking($booking, $request->rejection_reason);

        // Log
        $this->auditService->log(
            $request->user()->id,
            'zoom_rejected',
            'ZoomBooking',
            $booking->id,
            "Rejected: {$request->rejection_reason}"
        );

        return response()->json([
            'success' => true,
            'message' => 'Booking Zoom ditolak',
            'data' => new ZoomBookingResource($booking),
        ]);
    }

    /**
     * Get available zoom accounts for time slot
     */
    public function availableAccounts(Request $request): JsonResponse
    {
        $request->validate([
            'start_at' => 'required|date',
            'end_at' => 'required|date|after:start_at',
        ]);

        $available = $this->zoomService->getAvailableAccounts(
            $request->start_at,
            $request->end_at
        );

        return response()->json([
            'success' => true,
            'data' => ZoomAccountResource::collection($available),
        ]);
    }

    /**
     * Get all zoom accounts (Super Admin only)
     */
    public function accounts(): JsonResponse
    {
        $accounts = ZoomAccount::all();

        return response()->json([
            'success' => true,
            'data' => ZoomAccountResource::collection($accounts),
        ]);
    }

    /**
     * Get zoom booking statistics
     */
    public function statistics(): JsonResponse
    {
        $stats = [
            'total' => ZoomBooking::count(),
            'pending' => ZoomBooking::pending()->count(),
            'approved' => ZoomBooking::approved()->count(),
            'rejected' => ZoomBooking::status('rejected')->count(),
            'completed' => ZoomBooking::status('completed')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
