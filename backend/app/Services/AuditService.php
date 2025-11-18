<?php

namespace App\Services;

use App\Models\AuditLog;

class AuditService
{
    /**
     * Log an action
     */
    public function log(
        int $actorId, 
        string $action, 
        string $targetType, 
        ?int $targetId = null, 
        ?string $description = null
    ): AuditLog {
        return AuditLog::create([
            'actor_id' => $actorId,
            'action' => $action,
            'target_type' => $targetType,
            'target_id' => $targetId,
            'description' => $description,
        ]);
    }

    // Shorthand methods
    public function logTicketCreated($actorId, $ticket): AuditLog
    {
        return $this->log(
            $actorId,
            'ticket_created',
            'Ticket',
            $ticket->id,
            "Created ticket #{$ticket->code}"
        );
    }

    public function logTicketAssigned($actorId, $ticket, $assignee): AuditLog
    {
        return $this->log(
            $actorId,
            'ticket_assigned',
            'Ticket',
            $ticket->id,
            "Assigned ticket #{$ticket->code} to {$assignee->name}"
        );
    }

    public function logDiagnosisCreated($actorId, $diagnosis): AuditLog
    {
        return $this->log(
            $actorId,
            'diagnosis_created',
            'TicketDiagnosis',
            $diagnosis->id,
            "Created diagnosis for ticket #{$diagnosis->ticket->code}"
        );
    }

    public function logWorkOrderCreated($actorId, $workOrder): AuditLog
    {
        return $this->log(
            $actorId,
            'work_order_created',
            'WorkOrder',
            $workOrder->id,
            "Created {$workOrder->type} work order for ticket #{$workOrder->ticket->code}"
        );
    }

    public function logZoomApproved($actorId, $booking): AuditLog
    {
        return $this->log(
            $actorId,
            'zoom_approved',
            'ZoomBooking',
            $booking->id,
            "Approved zoom booking #{$booking->id}"
        );
    }
}
