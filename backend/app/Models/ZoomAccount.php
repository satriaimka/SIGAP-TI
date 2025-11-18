<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ZoomAccount extends Model
{
    protected $fillable = [
        'name',
        'email',
        'account_type',
        'capacity',
        'is_active',
        'host_key_enc',
        'host_key_last4',
        'note',
    ];

    protected $casts = [
        'capacity' => 'integer',
        'is_active' => 'boolean',
    ];

    protected $hidden = [
        'host_key_enc',
    ];

    public function bookings(): HasMany
    {
        return $this->hasMany(ZoomBooking::class);
    }

    // Scope untuk akun aktif
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
