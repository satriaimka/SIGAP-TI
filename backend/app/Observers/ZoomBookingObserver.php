<?php

namespace App\Observers;

use App\Models\ZoomBooking;
use App\Services\AuditService;

class ZoomBookingObserver
{
    protected AuditService $auditService;

    public function __construct(AuditService $auditService)
    {
        $this->auditService = $auditService;
    }

    /**
     * Handle the ZoomBooking "updated" event.
     */
    public function updated(ZoomBooking $booking): void
    {
        // Check if status changed
        if ($booking->isDirty('status')) {
            $oldStatus = $booking->getOriginal('status');
            $newStatus = $booking->status;

            // Log status change
            $this->auditService->log(
                auth()->id() ?? 0,
                'zoom_status_changed',
                'ZoomBooking',
                $booking->id,
                "Status changed from {$oldStatus} to {$newStatus}"
            );
        }
    }
}
