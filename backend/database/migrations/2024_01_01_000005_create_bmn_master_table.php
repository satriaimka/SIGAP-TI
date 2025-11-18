<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bmn_master', function (Blueprint $table) {
            $table->id();
            $table->string('kode_barang', 20);
            $table->string('nup', 20);
            $table->string('nama_barang', 150);
            $table->string('merk', 100)->nullable();
            $table->string('tipe_barang', 100)->nullable();
            $table->string('ruangan', 150)->nullable();
            $table->string('kondisi', 50)->nullable();
            $table->string('status_operasional', 50)->nullable();
            $table->integer('sisa_umur_semester')->nullable();
            
            $table->unique(['kode_barang', 'nup']);
            $table->index(['kode_barang', 'nup'], 'idx_bmn_master_kb_nup');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bmn_master');
    }
};
