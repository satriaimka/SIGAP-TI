<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asset_control_card_entry_spareparts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('entry_id')->constrained('asset_control_card_entries')->cascadeOnDelete();
            $table->string('name', 150);
            $table->integer('quantity')->default(1);
            $table->enum('unit', ['unit', 'paket', 'lisensi'])->default('unit');
            $table->string('remarks')->nullable();
            
            $table->index('entry_id', 'idx_ccs_entry');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asset_control_card_entry_spareparts');
    }
};
