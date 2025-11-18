<?php

namespace App\Services;

use App\Models\ZoomBooking;
use App\Models\ZoomAccount;
use App\Models\Ticket;
use Illuminate\Support\Facades\DB;

class ZoomBookingService
{
    /**
     * Approve zoom booking
     */
    public function approveBooking(ZoomBooking $booking, array $data): ZoomBooking
    {
        return DB::transaction(function () use ($booking, $data) {
            $booking->update([
                'zoom_account_id' => $data['zoom_account_id'],
                'meeting_link' => $data['meeting_link'],
                'passcode' => $data['passcode'],
                'status' => 'approved',
            ]);

            // Update ticket if exists
            if ($booking->ticket) {
                $booking->ticket->update(['status' => 'approved']);
            }

            return $booking->load(['zoomAccount', 'requester']);
        });
    }

    /**
     * Reject zoom booking
     */
    public function rejectBooking(ZoomBooking $booking, string $reason): ZoomBooking
    {
        return DB::transaction(function () use ($booking, $reason) {
            $booking->update([
                'rejection_reason' => $reason,
                'status' => 'rejected',
            ]);

            // Update ticket if exists
            if ($booking->ticket) {
                $booking->ticket->update(['status' => 'closed']);
            }

            return $booking;
        });
    }

    /**
     * Get available zoom accounts for time slot
     */
    public function getAvailableAccounts($startAt, $endAt)
    {
        // Get all active zoom accounts
        $allAccounts = ZoomAccount::active()->get();

        // Get booked accounts in the time range
        $bookedAccountIds = ZoomBooking::where('status', 'approved')
            ->where(function ($query) use ($startAt, $endAt) {
                $query->whereBetween('start_at', [$startAt, $endAt])
                    ->orWhereBetween('end_at', [$startAt, $endAt])
                    ->orWhere(function ($q) use ($startAt, $endAt) {
                        $q->where('start_at', '<=', $startAt)
                          ->where('end_at', '>=', $endAt);
                    });
            })
            ->pluck('zoom_account_id')
            ->toArray();

        // Return available accounts
        return $allAccounts->whereNotIn('id', $bookedAccountIds);
    }
}
