<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class AssetBmn extends Model
{
    public $timestamps = false;

    protected $table = 'assets_bmn';

    protected $fillable = [
        'bmn_master_id',
        'kode_barang',
        'nup',
        'nama_barang',
        'merk',
        'tipe_barang',
        'lokasi',
        'status_operasional',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    // Relationships
    public function bmnMaster(): BelongsTo
    {
        return $this->belongsTo(BmnMaster::class, 'bmn_master_id');
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(Ticket::class, 'asset_id');
    }

    public function controlCard(): HasOne
    {
        return $this->hasOne(AssetControlCard::class, 'asset_id');
    }
}
