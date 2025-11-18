<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AssetBmnResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'kode_barang' => $this->kode_barang,
            'nup' => $this->nup,
            'nama_barang' => $this->nama_barang,
            'merk' => $this->merk,
            'tipe_barang' => $this->tipe_barang,
            'lokasi' => $this->lokasi,
            'status_operasional' => $this->status_operasional,
            'bmn_master' => $this->whenLoaded('bmnMaster', function() {
                return [
                    'id' => $this->bmnMaster->id,
                    'ruangan' => $this->bmnMaster->ruangan,
                    'kondisi' => $this->bmnMaster->kondisi,
                    'sisa_umur_semester' => $this->bmnMaster->sisa_umur_semester,
                ];
            }),
            'tickets' => $this->whenLoaded('tickets', fn() => TicketResource::collection($this->tickets)),
            'control_card' => $this->whenLoaded('controlCard', fn() => new AssetControlCardResource($this->controlCard)),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
