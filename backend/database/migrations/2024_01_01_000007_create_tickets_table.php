<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->enum('type', ['repair', 'zoom']);
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('status', [
                'submitted', 'assigned', 'in_progress', 
                'waiting_wo', 'resolved', 'closed', 'unrepairable'
            ])->default('submitted');
            
            $table->foreignId('requester_id')->constrained('users');
            $table->foreignId('assignee_id')->nullable()->constrained('users');
            $table->foreignId('provider_admin_id')->nullable()->constrained('users');
            
            // Khusus repair
            $table->string('kode_barang', 20)->nullable();
            $table->string('nup', 20)->nullable();
            $table->string('location', 150)->nullable();
            $table->string('merk_snapshot', 100)->nullable();
            $table->enum('final_problem_type', ['hardware', 'software', 'lainnya'])->nullable();
            $table->boolean('repairable')->default(true);
            $table->text('unrepairable_reason')->nullable();
            $table->foreignId('asset_id')->nullable()->constrained('assets_bmn');
            
            $table->timestamps();
            $table->timestamp('resolved_at')->nullable();
            $table->timestamp('closed_at')->nullable();
            
            $table->index(['type', 'status'], 'idx_tickets_type_status');
            $table->index('assignee_id', 'idx_tickets_assignee');
            $table->index('asset_id', 'idx_tickets_asset');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
