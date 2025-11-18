<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asset_control_card_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('card_id')->constrained('asset_control_cards')->cascadeOnDelete();
            $table->foreignId('ticket_id')->constrained('tickets');
            $table->foreignId('work_order_id')->nullable()->constrained('work_orders');
            $table->string('vendor_name', 150)->nullable();
            $table->string('vendor_ref', 100)->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users');
            $table->timestamp('created_at')->useCurrent();
            
            $table->index('card_id', 'idx_cce_card');
            $table->index('ticket_id', 'idx_cce_ticket');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asset_control_card_entries');
    }
};
