<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\TicketDiagnosis;
use App\Models\WorkOrder;
use Illuminate\Support\Facades\DB;

class DiagnosisService
{
    protected WorkOrderService $workOrderService;

    public function __construct(WorkOrderService $workOrderService)
    {
        $this->workOrderService = $workOrderService;
    }

    /**
     * Create diagnosis and handle next actions
     */
    public function createDiagnosis(Ticket $ticket, array $data, int $technicianId): TicketDiagnosis
    {
        return DB::transaction(function () use ($ticket, $data, $technicianId) {
            // Create diagnosis
            $diagnosis = TicketDiagnosis::create([
                'ticket_id' => $ticket->id,
                'technician_id' => $technicianId,
                'inspection_note' => $data['inspection_note'],
                'root_cause' => $data['root_cause'],
                'final_problem_type' => $data['final_problem_type'],
                'can_repair_directly' => $data['can_repair_directly'],
                'repair_action' => $data['repair_action'] ?? null,
                'repair_result' => $data['repair_result'] ?? null,
                'next_action' => $data['next_action'],
                'next_action_note' => $data['next_action_note'] ?? null,
                'repairable' => $data['repairable'],
                'unrepairable_reason' => $data['unrepairable_reason'] ?? null,
            ]);

            // Update ticket
            $ticket->update([
                'final_problem_type' => $data['final_problem_type'],
                'repairable' => $data['repairable'],
                'unrepairable_reason' => $data['unrepairable_reason'] ?? null,
            ]);

            // Handle next action
            if ($data['can_repair_directly'] && $data['repair_result'] === 'berhasil') {
                // Directly resolved
                $ticket->update([
                    'status' => 'resolved',
                    'resolved_at' => now(),
                ]);
            } elseif (!$data['repairable']) {
                // Unrepairable
                $ticket->update(['status' => 'unrepairable']);
            } elseif ($data['next_action'] === 'sparepart') {
                // Create sparepart WO
                $this->workOrderService->createSparepartWorkOrder($ticket, $data['spareparts'] ?? []);
                $ticket->update(['status' => 'waiting_wo']);
            } elseif ($data['next_action'] === 'vendor') {
                // Create vendor WO
                $this->workOrderService->createVendorWorkOrder($ticket, $data['vendor_name'] ?? null);
                $ticket->update(['status' => 'waiting_wo']);
            } elseif ($data['next_action'] === 'license') {
                // Create license WO
                $this->workOrderService->createLicenseWorkOrder($ticket, $data['licenses'] ?? []);
                $ticket->update(['status' => 'waiting_wo']);
            }

            return $diagnosis->load(['technician', 'ticket']);
        });
    }
}
