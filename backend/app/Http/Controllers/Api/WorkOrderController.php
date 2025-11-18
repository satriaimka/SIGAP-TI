<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\WorkOrderResource;
use App\Models\WorkOrder;
use App\Models\Ticket;
use App\Services\WorkOrderService;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class WorkOrderController extends Controller
{
    protected WorkOrderService $workOrderService;
    protected AuditService $auditService;

    public function __construct(WorkOrderService $workOrderService, AuditService $auditService)
    {
        $this->workOrderService = $workOrderService;
        $this->auditService = $auditService;
    }

    /**
     * Get all work orders
     */
    public function index(Request $request): JsonResponse
    {
        $query = WorkOrder::with(['ticket', 'providerAdmin', 'spareparts']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        if ($request->has('type')) {
            $query->where('type', $request->type);
        }

        $workOrders = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => WorkOrderResource::collection($workOrders),
            'meta' => [
                'current_page' => $workOrders->currentPage(),
                'total' => $workOrders->total(),
                'per_page' => $workOrders->perPage(),
            ],
        ]);
    }

    /**
     * Show work order detail
     */
    public function show(WorkOrder $workOrder): JsonResponse
    {
        $workOrder->load(['ticket', 'providerAdmin', 'spareparts']);

        return response()->json([
            'success' => true,
            'data' => new WorkOrderResource($workOrder),
        ]);
    }

    /**
     * Update work order status (Admin Penyedia only)
     */
    public function updateStatus(Request $request, WorkOrder $workOrder): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:requested,in_procurement,delivered,completed,failed,cancelled',
            'note' => 'nullable|string',
        ]);

        $workOrder = $this->workOrderService->updateStatus(
            $workOrder,
            $request->status,
            $request->user()->id
        );

        if ($request->has('note')) {
            $workOrder->update(['note' => $request->note]);
        }

        // Log audit
        $this->auditService->log(
            $request->user()->id,
            'work_order_status_updated',
            'WorkOrder',
            $workOrder->id,
            "Updated status to {$request->status}"
        );

        return response()->json([
            'success' => true,
            'message' => 'Status work order berhasil diupdate',
            'data' => new WorkOrderResource($workOrder),
        ]);
    }

    /**
     * Update vendor information (Admin Penyedia only)
     */
    public function updateVendor(Request $request, WorkOrder $workOrder): JsonResponse
    {
        $request->validate([
            'vendor_name' => 'required|string|max:150',
            'vendor_ref' => 'nullable|string|max:100',
        ]);

        $workOrder->update([
            'vendor_name' => $request->vendor_name,
            'vendor_ref' => $request->vendor_ref,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Info vendor berhasil diupdate',
            'data' => new WorkOrderResource($workOrder),
        ]);
    }

    /**
     * Get work order statistics
     */
    public function statistics(): JsonResponse
    {
        $stats = [
            'total' => WorkOrder::count(),
            'requested' => WorkOrder::status('requested')->count(),
            'in_procurement' => WorkOrder::status('in_procurement')->count(),
            'delivered' => WorkOrder::status('delivered')->count(),
            'completed' => WorkOrder::status('completed')->count(),
            'failed' => WorkOrder::status('failed')->count(),
            'by_type' => [
                'sparepart' => WorkOrder::type('sparepart')->count(),
                'vendor' => WorkOrder::type('vendor')->count(),
                'license' => WorkOrder::type('license')->count(),
            ],
        ];

        return response()->json([
            'success' => true,
            'data' => $stats,
        ]);
    }
}
