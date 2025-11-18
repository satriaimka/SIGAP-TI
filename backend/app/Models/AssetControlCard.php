<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AssetControlCard extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'asset_id',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function asset(): BelongsTo
    {
        return $this->belongsTo(AssetBmn::class, 'asset_id');
    }

    public function entries(): HasMany
    {
        return $this->hasMany(AssetControlCardEntry::class, 'card_id');
    }
}
