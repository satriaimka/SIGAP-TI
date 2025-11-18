<?php

namespace App\Observers;

use App\Models\WorkOrder;
use App\Services\NotificationService;
use App\Services\AuditService;

class WorkOrderObserver
{
    protected NotificationService $notificationService;
    protected AuditService $auditService;

    public function __construct(NotificationService $notificationService, AuditService $auditService)
    {
        $this->notificationService = $notificationService;
        $this->auditService = $auditService;
    }

    /**
     * Handle the WorkOrder "created" event.
     */
    public function created(WorkOrder $workOrder): void
    {
        // Notify admin penyedia about new work order
        $adminPenyedia = \App\Models\User::whereHas('roles', fn($q) => $q->where('name', 'admin_penyedia'))
            ->where('status', 'active')
            ->get();

        foreach ($adminPenyedia as $admin) {
            $this->notificationService->create(
                $admin->id,
                'Work Order Baru',
                "Work Order baru {$workOrder->code} telah dibuat",
                'WorkOrder',
                $workOrder->id
            );
        }
    }

    /**
     * Handle the WorkOrder "updated" event.
     */
    public function updated(WorkOrder $workOrder): void
    {
        // Check if status changed
        if ($workOrder->isDirty('status')) {
            $oldStatus = $workOrder->getOriginal('status');
            $newStatus = $workOrder->status;

            // Notify ticket requester about WO status change
            if ($workOrder->ticket) {
                $this->notificationService->create(
                    $workOrder->ticket->requester_id,
                    'Update Work Order',
                    "Work Order {$workOrder->code} status: {$newStatus}",
                    'WorkOrder',
                    $workOrder->id
                );
            }

            // Log status change
            $this->auditService->log(
                auth()->id() ?? 0,
                'wo_status_changed',
                'WorkOrder',
                $workOrder->id,
                "Status changed from {$oldStatus} to {$newStatus}"
            );
        }
    }
}
