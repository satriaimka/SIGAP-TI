<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketDiagnosisResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'inspection_note' => $this->inspection_note,
            'root_cause' => $this->root_cause,
            'final_problem_type' => $this->final_problem_type,
            'can_repair_directly' => $this->can_repair_directly,
            'repair_action' => $this->repair_action,
            'repair_result' => $this->repair_result,
            'next_action' => $this->next_action,
            'next_action_note' => $this->next_action_note,
            'repairable' => $this->repairable,
            'unrepairable_reason' => $this->unrepairable_reason,
            'technician' => $this->whenLoaded('technician', fn() => new UserResource($this->technician)),
            'diagnosed_at' => $this->diagnosed_at?->toISOString(),
        ];
    }
}
