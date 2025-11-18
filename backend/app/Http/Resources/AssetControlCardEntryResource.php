<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AssetControlCardEntryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'card_id' => $this->card_id,
            'ticket_id' => $this->ticket_id,
            'work_order_id' => $this->work_order_id,
            'vendor_name' => $this->vendor_name,
            'vendor_ref' => $this->vendor_ref,
            
            // Relations
            'card' => $this->whenLoaded('card', fn() => [
                'id' => $this->card->id,
                'asset' => $this->whenLoaded('card.asset', fn() => new AssetBmnResource($this->card->asset)),
            ]),
            'ticket' => $this->whenLoaded('ticket', fn() => new TicketResource($this->ticket)),
            'work_order' => $this->whenLoaded('workOrder', fn() => new WorkOrderResource($this->workOrder)),
            'spareparts' => $this->whenLoaded('spareparts', fn() => AssetControlCardEntrySparepartResource::collection($this->spareparts)),
            'creator' => $this->whenLoaded('creator', fn() => new UserResource($this->creator)),
            
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
