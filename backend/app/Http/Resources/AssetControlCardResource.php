<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AssetControlCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'asset' => $this->whenLoaded('asset', fn() => new AssetBmnResource($this->asset)),
            'entries_count' => $this->whenCounted('entries'),
            'entries' => $this->whenLoaded('entries', fn() => AssetControlCardEntryResource::collection($this->entries)),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
