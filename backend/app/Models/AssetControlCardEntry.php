<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AssetControlCardEntry extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'card_id',
        'ticket_id',
        'work_order_id',
        'vendor_name',
        'vendor_ref',
        'created_by',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    public function card(): BelongsTo
    {
        return $this->belongsTo(AssetControlCard::class, 'card_id');
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(WorkOrder::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function spareparts(): HasMany
    {
        return $this->hasMany(AssetControlCardEntrySparepart::class, 'entry_id');
    }
}
