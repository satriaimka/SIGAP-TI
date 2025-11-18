<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkOrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'status' => $this->status,
            'vendor_name' => $this->vendor_name,
            'vendor_ref' => $this->vendor_ref,
            'note' => $this->note,
            'provider_admin' => $this->whenLoaded('providerAdmin', fn() => new UserResource($this->providerAdmin)),
            'spareparts' => $this->whenLoaded('spareparts', fn() => WorkOrderSparepartResource::collection($this->spareparts)),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
            'completed_at' => $this->completed_at?->toISOString(),
        ];
    }
}
