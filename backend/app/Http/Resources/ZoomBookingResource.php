<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ZoomBookingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'start_at' => $this->start_at?->toISOString(),
            'end_at' => $this->end_at?->toISOString(),
            'cohost_name' => $this->cohost_name,
            'breakout_rooms' => $this->breakout_rooms,
            'participants_est' => $this->participants_est,
            'supporting_file_path' => $this->supporting_file_path,
            'meeting_link' => $this->meeting_link,
            'passcode' => $this->passcode,
            'rejection_reason' => $this->rejection_reason,
            'zoom_account' => $this->whenLoaded('zoomAccount', fn() => new ZoomAccountResource($this->zoomAccount)),
            'requester' => $this->whenLoaded('requester', fn() => new UserResource($this->requester)),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
