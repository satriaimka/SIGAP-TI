<?php

namespace App\Observers;

use App\Models\Ticket;
use App\Services\NotificationService;
use App\Services\AuditService;

class TicketObserver
{
    protected NotificationService $notificationService;
    protected AuditService $auditService;

    public function __construct(NotificationService $notificationService, AuditService $auditService)
    {
        $this->notificationService = $notificationService;
        $this->auditService = $auditService;
    }

    /**
     * Handle the Ticket "created" event.
     */
    public function created(Ticket $ticket): void
    {
        // Already handled in controller, but keeping for consistency
    }

    /**
     * Handle the Ticket "updated" event.
     */
    public function updated(Ticket $ticket): void
    {
        // Check if status changed
        if ($ticket->isDirty('status')) {
            $oldStatus = $ticket->getOriginal('status');
            $newStatus = $ticket->status;

            // Log status change
            $this->auditService->log(
                auth()->id() ?? 0,
                'ticket_status_changed',
                'Ticket',
                $ticket->id,
                "Status changed from {$oldStatus} to {$newStatus}"
            );

            // Notify on specific status changes
            if ($newStatus === 'resolved') {
                $this->notificationService->create(
                    $ticket->requester_id,
                    'Tiket Selesai',
                    "Tiket {$ticket->code} telah selesai diperbaiki",
                    'Ticket',
                    $ticket->id
                );
            }
        }

        // Check if assigned to technician
        if ($ticket->isDirty('assignee_id') && $ticket->assignee_id) {
            // Already notified in controller
        }
    }

    /**
     * Handle the Ticket "deleting" event.
     */
    public function deleting(Ticket $ticket): void
    {
        // Log deletion
        if (auth()->check()) {
            $this->auditService->log(
                auth()->id(),
                'ticket_deleted',
                'Ticket',
                $ticket->id,
                "Ticket {$ticket->code} deleted"
            );
        }
    }
}
