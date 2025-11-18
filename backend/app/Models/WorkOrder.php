<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkOrder extends Model
{
    protected $fillable = [
        'ticket_id',
        'type',
        'status',
        'provider_admin_id',
        'vendor_name',
        'vendor_ref',
        'note',
        'completed_at',
    ];

    protected $casts = [
        'completed_at' => 'datetime',
    ];

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function providerAdmin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'provider_admin_id');
    }

    public function spareparts(): HasMany
    {
        return $this->hasMany(WorkOrderSparepart::class);
    }

    public function controlCardEntries(): HasMany
    {
        return $this->hasMany(AssetControlCardEntry::class);
    }

    // Scopes
    public function scopeType($query, string $type)
    {
        return $query->where('type', $type);
    }

    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }
}
