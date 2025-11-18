<?php

namespace App\Services;

use App\Mail\TicketNotification;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class NotificationService
{
    protected WhatsAppService $whatsappService;

    public function __construct(WhatsAppService $whatsappService)
    {
        $this->whatsappService = $whatsappService;
    }

    /**
     * Create notification for user
     * Channels: database, email, whatsapp
     */
    public function create(
        int $userId, 
        string $title, 
        string $message, 
        array $channels = ['database'],
        ?string $actionUrl = null
    ): Notification {
        // Always create database notification
        $notification = Notification::create([
            'user_id' => $userId,
            'title' => $title,
            'message' => $message,
            'is_read' => false,
        ]);

        // Get user for email/whatsapp
        $user = User::find($userId);

        // Send email if requested and user has email
        if (in_array('email', $channels) && $user && $user->email) {
            $this->sendEmail($user->email, $title, $message, $actionUrl);
        }

        // Send WhatsApp if requested and user has phone
        if (in_array('whatsapp', $channels) && $user && $user->phone) {
            $this->sendWhatsApp($user->phone, $title, $message);
        }

        return $notification;
    }

    /**
     * Create notification for multiple users
     */
    public function createBulk(
        array $userIds, 
        string $title, 
        string $message, 
        array $channels = ['database'],
        ?string $actionUrl = null
    ): void {
        foreach ($userIds as $userId) {
            $this->create($userId, $title, $message, $channels, $actionUrl);
        }
    }

    /**
     * Send email notification
     */
    protected function sendEmail(string $email, string $title, string $message, ?string $actionUrl = null): void
    {
        try {
            Mail::to($email)->send(new TicketNotification($title, $message, $actionUrl));
            Log::info("Email sent to {$email}: {$title}");
        } catch (\Exception $e) {
            Log::error("Failed to send email to {$email}: " . $e->getMessage());
        }
    }

    /**
     * Send WhatsApp notification
     */
    protected function sendWhatsApp(string $phone, string $title, string $message): void
    {
        try {
            $this->whatsappService->sendTicketNotification($phone, $title, $message);
        } catch (\Exception $e) {
            Log::error("Failed to send WhatsApp to {$phone}: " . $e->getMessage());
        }
    }

    /**
     * Mark notification as read
     */
    public function markAsRead(Notification $notification): Notification
    {
        $notification->update(['is_read' => true]);
        return $notification;
    }

    /**
     * Mark all user notifications as read
     */
    public function markAllAsRead(int $userId): int
    {
        return Notification::where('user_id', $userId)
            ->where('is_read', false)
            ->update(['is_read' => true]);
    }

    // ==================== NOTIFICATION TEMPLATES ====================

    /**
     * Notify when new ticket is created
     */
    public function notifyTicketCreated($ticket): void
    {
        // Notify admin_layanan
        $admins = User::whereHas('roles', function($q) {
            $q->where('name', 'admin_layanan');
        })->pluck('id')->toArray();

        $this->createBulk(
            $admins, 
            'Tiket Baru', 
            "Tiket baru #{$ticket->code} telah dibuat oleh {$ticket->requester->name}",
            ['database', 'email'], // Email to admin
            config('app.frontend_url') . "/tickets/{$ticket->id}"
        );
    }

    /**
     * Notify when ticket is assigned
     */
    public function notifyTicketAssigned($ticket): void
    {
        // Notify technician - with email & WhatsApp
        if ($ticket->assignee_id) {
            $this->create(
                $ticket->assignee_id,
                'Tiket Ditugaskan',
                "Anda ditugaskan untuk menangani tiket #{$ticket->code}: {$ticket->title}",
                ['database', 'email', 'whatsapp'], // All channels
                config('app.frontend_url') . "/tickets/{$ticket->id}"
            );
        }

        // Notify requester - with email
        $this->create(
            $ticket->requester_id,
            'Tiket Ditugaskan',
            "Tiket #{$ticket->code} Anda telah ditugaskan ke teknisi dan sedang dalam proses penanganan.",
            ['database', 'email'],
            config('app.frontend_url') . "/tickets/{$ticket->id}"
        );
    }

    /**
     * Notify when ticket diagnosis is created
     */
    public function notifyDiagnosisCreated($ticket): void
    {
        $this->create(
            $ticket->requester_id,
            'Diagnosis Tiket Selesai',
            "Teknisi telah menyelesaikan diagnosis untuk tiket #{$ticket->code}. Silakan cek hasilnya.",
            ['database', 'email', 'whatsapp'],
            config('app.frontend_url') . "/tickets/{$ticket->id}"
        );
    }

    /**
     * Notify when work order is created
     */
    public function notifyWorkOrderCreated($workOrder): void
    {
        // Notify admin penyedia
        $providers = User::whereHas('roles', function($q) {
            $q->where('name', 'admin_penyedia');
        })->pluck('id')->toArray();

        $this->createBulk(
            $providers,
            'Work Order Baru',
            "Work Order baru untuk tiket #{$workOrder->ticket->code}. Tipe: {$workOrder->type}",
            ['database', 'email'],
            config('app.frontend_url') . "/work-orders/{$workOrder->id}"
        );

        // Notify requester
        $this->create(
            $workOrder->ticket->requester_id,
            'Work Order Dibuat',
            "Work order telah dibuat untuk tiket #{$workOrder->ticket->code}. Menunggu proses pengadaan.",
            ['database', 'email'],
            config('app.frontend_url') . "/tickets/{$workOrder->ticket->id}"
        );
    }

    /**
     * Notify when work order is completed
     */
    public function notifyWorkOrderCompleted($workOrder): void
    {
        // Notify technician
        if ($workOrder->ticket->assignee_id) {
            $this->create(
                $workOrder->ticket->assignee_id,
                'Work Order Selesai',
                "Work Order untuk tiket #{$workOrder->ticket->code} telah selesai. Silakan lanjutkan perbaikan.",
                ['database', 'email', 'whatsapp'],
                config('app.frontend_url') . "/work-orders/{$workOrder->id}"
            );
        }

        // Notify requester
        $this->create(
            $workOrder->ticket->requester_id,
            'Work Order Selesai',
            "Work Order untuk tiket #{$workOrder->ticket->code} telah selesai. Perbaikan akan segera dilanjutkan.",
            ['database', 'email'],
            config('app.frontend_url') . "/tickets/{$workOrder->ticket->id}"
        );
    }

    /**
     * Notify when ticket is resolved
     */
    public function notifyTicketResolved($ticket): void
    {
        $this->create(
            $ticket->requester_id,
            'Tiket Selesai',
            "Tiket #{$ticket->code} Anda telah selesai diperbaiki. Terima kasih.",
            ['database', 'email', 'whatsapp'],
            config('app.frontend_url') . "/tickets/{$ticket->id}"
        );
    }

    /**
     * Notify when zoom booking is approved
     */
    public function notifyZoomApproved($booking): void
    {
        $this->create(
            $booking->requester_id,
            'Booking Zoom Disetujui',
            "Booking Zoom Anda untuk {$booking->start_at} telah disetujui.\n\nLink: {$booking->meeting_link}\nPasscode: {$booking->passcode}",
            ['database', 'email', 'whatsapp'], // All channels for important info
            config('app.frontend_url') . "/zoom/bookings/{$booking->id}"
        );
    }

    /**
     * Notify when zoom booking is rejected
     */
    public function notifyZoomRejected($booking): void
    {
        $this->create(
            $booking->requester_id,
            'Booking Zoom Ditolak',
            "Booking Zoom Anda untuk {$booking->start_at} ditolak.\n\nAlasan: {$booking->rejection_reason}",
            ['database', 'email', 'whatsapp'],
            config('app.frontend_url') . "/zoom/bookings/{$booking->id}"
        );
    }

    /**
     * Notify when comment is added to ticket
     */
    public function notifyCommentAdded($comment, $ticket): void
    {
        $notifyUsers = [];

        // Notify requester if not the commenter
        if ($ticket->requester_id !== $comment->user_id) {
            $notifyUsers[] = $ticket->requester_id;
        }

        // Notify assignee if exists and not the commenter
        if ($ticket->assignee_id && $ticket->assignee_id !== $comment->user_id) {
            $notifyUsers[] = $ticket->assignee_id;
        }

        foreach ($notifyUsers as $userId) {
            $this->create(
                $userId,
                'Komentar Baru',
                "{$comment->user->name} menambahkan komentar pada tiket #{$ticket->code}",
                ['database', 'email'],
                config('app.frontend_url') . "/tickets/{$ticket->id}"
            );
        }
    }
}

