<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AssetControlCardEntrySparepart extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'entry_id',
        'name',
        'quantity',
        'unit',
        'remarks',
    ];

    protected $casts = [
        'quantity' => 'integer',
    ];

    public function entry(): BelongsTo
    {
        return $this->belongsTo(AssetControlCardEntry::class, 'entry_id');
    }
}
