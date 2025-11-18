<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('work_order_spareparts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('work_order_id')->constrained('work_orders')->cascadeOnDelete();
            $table->string('name', 150);
            $table->integer('quantity')->default(1);
            $table->enum('unit', ['unit', 'paket', 'lisensi'])->default('unit');
            $table->string('remarks')->nullable();
            $table->integer('received_qty')->default(0);
            $table->timestamp('received_at')->nullable();
            
            $table->index('work_order_id', 'idx_wosp_wo');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('work_order_spareparts');
    }
};
