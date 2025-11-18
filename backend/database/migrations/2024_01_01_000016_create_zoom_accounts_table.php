<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('zoom_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('email', 150)->unique();
            $table->enum('account_type', ['PRO', 'LARGE', 'WEBINAR'])->default('PRO');
            $table->integer('capacity')->default(100);
            $table->boolean('is_active')->default(true);
            $table->string('host_key_enc')->nullable();
            $table->string('host_key_last4', 10)->nullable();
            $table->string('note')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('zoom_accounts');
    }
};
