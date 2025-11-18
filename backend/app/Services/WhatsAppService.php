<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class WhatsAppService
{
    protected string $apiUrl;
    protected string $apiKey;

    public function __construct()
    {
        $this->apiUrl = config('services.whatsapp.api_url');
        $this->apiKey = config('services.whatsapp.api_key');
    }

    /**
     * Send WhatsApp message using Fonnte API
     * Docs: https://fonnte.com/api-docs/
     */
    public function sendMessage(string $phoneNumber, string $message): bool
    {
        if (!$this->apiKey || $this->apiKey === 'your_fonnte_api_key_here') {
            Log::warning('WhatsApp API key not configured, skipping notification');
            return false;
        }

        // Format phone number: remove leading 0, add 62
        $formattedPhone = $this->formatPhoneNumber($phoneNumber);

        try {
            $response = Http::withHeaders([
                'Authorization' => $this->apiKey,
            ])->post($this->apiUrl . '/send', [
                'target' => $formattedPhone,
                'message' => $message,
                'countryCode' => '62',
            ]);

            if ($response->successful()) {
                Log::info('WhatsApp notification sent', [
                    'phone' => $formattedPhone,
                    'status' => $response->json()['status'] ?? 'unknown'
                ]);
                return true;
            }

            Log::error('WhatsApp notification failed', [
                'phone' => $formattedPhone,
                'response' => $response->json()
            ]);
            return false;

        } catch (\Exception $e) {
            Log::error('WhatsApp notification error: ' . $e->getMessage());
            return false;
        }
    }

    /**
     * Format phone number for WhatsApp
     * Input: 08123456789 or 628123456789
     * Output: 628123456789
     */
    protected function formatPhoneNumber(string $phone): string
    {
        // Remove spaces, dashes, parentheses
        $phone = preg_replace('/[^0-9]/', '', $phone);

        // Remove leading 0
        if (str_starts_with($phone, '0')) {
            $phone = '62' . substr($phone, 1);
        }

        // Add 62 if not present
        if (!str_starts_with($phone, '62')) {
            $phone = '62' . $phone;
        }

        return $phone;
    }

    /**
     * Send notification with template
     */
    public function sendTicketNotification(string $phoneNumber, string $title, string $message): bool
    {
        $formattedMessage = "*{$title}*\n\n{$message}\n\n_SIGAP TI - BPS Provinsi NTB_";
        return $this->sendMessage($phoneNumber, $formattedMessage);
    }
}
