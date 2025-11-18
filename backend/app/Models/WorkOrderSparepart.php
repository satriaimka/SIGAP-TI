<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkOrderSparepart extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'work_order_id',
        'name',
        'quantity',
        'unit',
        'remarks',
        'received_qty',
        'received_at',
    ];

    protected $casts = [
        'quantity' => 'integer',
        'received_qty' => 'integer',
        'received_at' => 'datetime',
    ];

    public function workOrder(): BelongsTo
    {
        return $this->belongsTo(WorkOrder::class);
    }
}
