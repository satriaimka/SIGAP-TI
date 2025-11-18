<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\WorkOrder;
use App\Models\WorkOrderSparepart;
use Illuminate\Support\Facades\DB;

class WorkOrderService
{
    /**
     * Create sparepart work order
     */
    public function createSparepartWorkOrder(Ticket $ticket, array $spareparts): WorkOrder
    {
        return DB::transaction(function () use ($ticket, $spareparts) {
            $workOrder = WorkOrder::create([
                'ticket_id' => $ticket->id,
                'type' => 'sparepart',
                'status' => 'requested',
            ]);

            foreach ($spareparts as $sparepart) {
                WorkOrderSparepart::create([
                    'work_order_id' => $workOrder->id,
                    'name' => $sparepart['name'],
                    'quantity' => $sparepart['quantity'],
                    'unit' => $sparepart['unit'],
                    'remarks' => $sparepart['remarks'] ?? null,
                ]);
            }

            return $workOrder->load('spareparts');
        });
    }

    /**
     * Create vendor work order
     */
    public function createVendorWorkOrder(Ticket $ticket, ?string $vendorName = null): WorkOrder
    {
        return WorkOrder::create([
            'ticket_id' => $ticket->id,
            'type' => 'vendor',
            'status' => 'requested',
            'vendor_name' => $vendorName,
        ]);
    }

    /**
     * Create license work order
     */
    public function createLicenseWorkOrder(Ticket $ticket, array $licenses): WorkOrder
    {
        return DB::transaction(function () use ($ticket, $licenses) {
            $workOrder = WorkOrder::create([
                'ticket_id' => $ticket->id,
                'type' => 'license',
                'status' => 'requested',
            ]);

            foreach ($licenses as $license) {
                WorkOrderSparepart::create([
                    'work_order_id' => $workOrder->id,
                    'name' => $license['name'],
                    'quantity' => $license['quantity'],
                    'unit' => 'lisensi',
                    'remarks' => $license['remarks'] ?? null,
                ]);
            }

            return $workOrder->load('spareparts');
        });
    }

    /**
     * Update work order status
     */
    public function updateStatus(WorkOrder $workOrder, string $status, ?int $providerAdminId = null): WorkOrder
    {
        $data = ['status' => $status];

        if ($providerAdminId) {
            $data['provider_admin_id'] = $providerAdminId;
        }

        if (in_array($status, ['delivered', 'completed'])) {
            $data['completed_at'] = now();
        }

        $workOrder->update($data);

        return $workOrder;
    }
}
