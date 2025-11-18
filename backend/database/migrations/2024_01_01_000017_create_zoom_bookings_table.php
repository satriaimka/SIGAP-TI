<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('zoom_bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ticket_id')->nullable()->constrained('tickets')->nullOnDelete();
            $table->foreignId('zoom_account_id')->nullable()->constrained('zoom_accounts')->nullOnDelete();
            $table->foreignId('requester_id')->constrained('users');
            
            $table->enum('status', ['pending', 'approved', 'rejected', 'completed', 'closed'])->default('pending');
            
            // Detail booking
            $table->dateTime('start_at')->nullable();
            $table->dateTime('end_at')->nullable();
            $table->string('cohost_name', 150)->nullable();
            $table->integer('breakout_rooms')->default(0);
            $table->integer('participants_est')->nullable();
            $table->string('supporting_file_path')->nullable();
            
            // Info meeting
            $table->string('meeting_link')->nullable();
            $table->string('passcode', 50)->nullable();
            $table->string('rejection_reason')->nullable();
            
            $table->timestamps();
            
            $table->index('status', 'idx_zb_status');
            $table->index(['start_at', 'end_at'], 'idx_zb_time');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('zoom_bookings');
    }
};
