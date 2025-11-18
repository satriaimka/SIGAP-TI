<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ticket_diagnoses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->foreignId('technician_id')->nullable()->constrained('users')->nullOnDelete();
            
            $table->text('inspection_note');
            $table->text('root_cause');
            $table->enum('final_problem_type', ['hardware', 'software', 'lainnya']);
            
            $table->boolean('can_repair_directly')->default(false);
            $table->text('repair_action')->nullable();
            $table->enum('repair_result', ['berhasil', 'masih_bermasalah', 'tidak_diperbaiki'])->nullable();
            
            $table->enum('next_action', ['none', 'sparepart', 'vendor', 'license'])->default('none');
            $table->text('next_action_note')->nullable();
            
            $table->boolean('repairable')->default(true);
            $table->text('unrepairable_reason')->nullable();
            
            $table->timestamp('diagnosed_at')->useCurrent();
            
            $table->index('ticket_id', 'idx_diag_ticket');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ticket_diagnoses');
    }
};
