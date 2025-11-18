<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assets_bmn', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bmn_master_id')->nullable()->constrained('bmn_master')->nullOnDelete();
            $table->string('kode_barang', 20);
            $table->string('nup', 20);
            $table->string('nama_barang', 150);
            $table->string('merk', 100)->nullable();
            $table->string('tipe_barang', 100)->nullable();
            $table->string('lokasi', 150)->nullable();
            $table->string('status_operasional', 50)->nullable();
            $table->timestamp('created_at')->useCurrent();
            
            $table->unique(['kode_barang', 'nup']);
            $table->index(['kode_barang', 'nup'], 'idx_assets_bmn_kb_nup');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assets_bmn');
    }
};
