<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('work_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->constrained('tickets')->cascadeOnDelete();
            $table->enum('type', ['sparepart', 'vendor', 'license']);
            $table->enum('status', [
                'requested', 'in_procurement', 'delivered', 
                'completed', 'failed', 'cancelled'
            ])->default('requested');
            $table->foreignId('provider_admin_id')->nullable()->constrained('users');
            $table->string('vendor_name', 150)->nullable();
            $table->string('vendor_ref', 100)->nullable();
            $table->text('note')->nullable();
            $table->timestamps();
            $table->timestamp('completed_at')->nullable();
            
            $table->index('ticket_id', 'idx_wo_ticket');
            $table->index('status', 'idx_wo_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('work_orders');
    }
};
