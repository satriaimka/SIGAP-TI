<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Ticket extends Model
{
    protected $fillable = [
        'code',
        'type',
        'title',
        'description',
        'status',
        'requester_id',
        'assignee_id',
        'provider_admin_id',
        'kode_barang',
        'nup',
        'location',
        'merk_snapshot',
        'final_problem_type',
        'repairable',
        'unrepairable_reason',
        'asset_id',
        'resolved_at',
        'closed_at',
    ];

    protected $casts = [
        'repairable' => 'boolean',
        'resolved_at' => 'datetime',
        'closed_at' => 'datetime',
    ];

    // Relationships
    public function requester(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requester_id');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }

    public function providerAdmin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'provider_admin_id');
    }

    public function asset(): BelongsTo
    {
        return $this->belongsTo(AssetBmn::class, 'asset_id');
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(TicketAttachment::class);
    }

    public function diagnosis(): HasOne
    {
        return $this->hasOne(TicketDiagnosis::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(TicketComment::class);
    }

    public function workOrders(): HasMany
    {
        return $this->hasMany(WorkOrder::class);
    }

    public function zoomBooking(): HasOne
    {
        return $this->hasOne(ZoomBooking::class);
    }

    public function controlCardEntries(): HasMany
    {
        return $this->hasMany(AssetControlCardEntry::class);
    }

    // Scopes
    public function scopeRepair($query)
    {
        return $query->where('type', 'repair');
    }

    public function scopeZoom($query)
    {
        return $query->where('type', 'zoom');
    }

    public function scopeStatus($query, string $status)
    {
        return $query->where('status', $status);
    }
}
