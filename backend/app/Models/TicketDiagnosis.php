<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TicketDiagnosis extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'ticket_id',
        'technician_id',
        'inspection_note',
        'root_cause',
        'final_problem_type',
        'can_repair_directly',
        'repair_action',
        'repair_result',
        'next_action',
        'next_action_note',
        'repairable',
        'unrepairable_reason',
    ];

    protected $casts = [
        'can_repair_directly' => 'boolean',
        'repairable' => 'boolean',
        'diagnosed_at' => 'datetime',
    ];

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function technician(): BelongsTo
    {
        return $this->belongsTo(User::class, 'technician_id');
    }
}
