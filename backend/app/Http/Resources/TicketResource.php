<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'type' => $this->type,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            
            // Repair specific
            'kode_barang' => $this->when($this->type === 'repair', $this->kode_barang),
            'nup' => $this->when($this->type === 'repair', $this->nup),
            'location' => $this->when($this->type === 'repair', $this->location),
            'merk_snapshot' => $this->when($this->type === 'repair', $this->merk_snapshot),
            'final_problem_type' => $this->when($this->type === 'repair', $this->final_problem_type),
            'repairable' => $this->when($this->type === 'repair', $this->repairable),
            'unrepairable_reason' => $this->when($this->type === 'repair', $this->unrepairable_reason),
            
            // Relations
            'requester' => $this->whenLoaded('requester', fn() => new UserResource($this->requester)),
            'assignee' => $this->whenLoaded('assignee', fn() => new UserResource($this->assignee)),
            'provider_admin' => $this->whenLoaded('providerAdmin', fn() => new UserResource($this->providerAdmin)),
            'asset' => $this->whenLoaded('asset', fn() => new AssetBmnResource($this->asset)),
            'attachments' => $this->whenLoaded('attachments', fn() => TicketAttachmentResource::collection($this->attachments)),
            'diagnosis' => $this->whenLoaded('diagnosis', fn() => new TicketDiagnosisResource($this->diagnosis)),
            'comments' => $this->whenLoaded('comments', fn() => TicketCommentResource::collection($this->comments)),
            'work_orders' => $this->whenLoaded('workOrders', fn() => WorkOrderResource::collection($this->workOrders)),
            'zoom_booking' => $this->whenLoaded('zoomBooking', fn() => new ZoomBookingResource($this->zoomBooking)),
            
            // Timestamps
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
            'resolved_at' => $this->resolved_at?->toISOString(),
            'closed_at' => $this->closed_at?->toISOString(),
        ];
    }
}
