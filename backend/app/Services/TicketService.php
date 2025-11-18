<?php

namespace App\Services;

use App\Models\Ticket;
use App\Models\AssetBmn;
use App\Models\BmnMaster;
use App\Models\TicketAttachment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class TicketService
{
    /**
     * Generate unique ticket code
     */
    public function generateTicketCode(string $type): string
    {
        $prefix = $type === 'repair' ? 'RPR' : 'ZOM';
        $year = date('Y');
        $month = date('m');
        
        $lastTicket = Ticket::where('code', 'like', "{$prefix}-{$year}{$month}%")
            ->orderBy('code', 'desc')
            ->first();
        
        if ($lastTicket) {
            $lastNumber = (int) substr($lastTicket->code, -4);
            $newNumber = str_pad($lastNumber + 1, 4, '0', STR_PAD_LEFT);
        } else {
            $newNumber = '0001';
        }
        
        return "{$prefix}-{$year}{$month}{$newNumber}";
    }

    /**
     * Create repair ticket
     */
    public function createRepairTicket(array $data, $requesterId): Ticket
    {
        return DB::transaction(function () use ($data, $requesterId) {
            // Generate ticket code
            $code = $this->generateTicketCode('repair');
            
            // Get or create asset
            $asset = $this->getOrCreateAsset($data['kode_barang'], $data['nup'], $data['location']);
            
            // Get merk from asset or master
            $merk = $asset ? $asset->merk : $this->getMerkFromMaster($data['kode_barang'], $data['nup']);
            
            // Create ticket
            $ticket = Ticket::create([
                'code' => $code,
                'type' => 'repair',
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'status' => 'submitted',
                'requester_id' => $requesterId,
                'kode_barang' => $data['kode_barang'],
                'nup' => $data['nup'],
                'location' => $data['location'],
                'merk_snapshot' => $merk,
                'asset_id' => $asset?->id,
            ]);
            
            // Handle attachments if any
            if (isset($data['attachments'])) {
                $this->storeAttachments($ticket->id, $data['attachments'], $requesterId);
            }
            
            return $ticket->load(['requester', 'asset', 'attachments']);
        });
    }

    /**
     * Create zoom booking ticket
     */
    public function createZoomTicket(array $data, $requesterId): Ticket
    {
        return DB::transaction(function () use ($data, $requesterId) {
            // Generate ticket code
            $code = $this->generateTicketCode('zoom');
            
            // Create ticket
            $ticket = Ticket::create([
                'code' => $code,
                'type' => 'zoom',
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'status' => 'submitted',
                'requester_id' => $requesterId,
            ]);
            
            // Create zoom booking
            $ticket->zoomBooking()->create([
                'requester_id' => $requesterId,
                'status' => 'pending',
                'start_at' => $data['start_at'],
                'end_at' => $data['end_at'],
                'cohost_name' => $data['cohost_name'] ?? null,
                'breakout_rooms' => $data['breakout_rooms'] ?? 0,
                'participants_est' => $data['participants_est'] ?? null,
                'supporting_file_path' => $data['supporting_file_path'] ?? null,
            ]);
            
            return $ticket->load(['requester', 'zoomBooking']);
        });
    }

    /**
     * Assign ticket to technician
     */
    public function assignTicket(Ticket $ticket, int $assigneeId): Ticket
    {
        $ticket->update([
            'assignee_id' => $assigneeId,
            'status' => 'assigned',
        ]);
        
        return $ticket->load(['assignee']);
    }

    /**
     * Get recommended technician (least busy)
     */
    public function getRecommendedTechnician()
    {
        return DB::table('users')
            ->join('user_roles', 'users.id', '=', 'user_roles.user_id')
            ->join('roles', 'user_roles.role_id', '=', 'roles.id')
            ->where('roles.name', 'teknisi')
            ->where('users.status', 'active')
            ->leftJoin('tickets', function($join) {
                $join->on('users.id', '=', 'tickets.assignee_id')
                    ->whereIn('tickets.status', ['assigned', 'in_progress', 'waiting_wo']);
            })
            ->select('users.id', 'users.name', 'users.email', DB::raw('COUNT(tickets.id) as active_tickets'))
            ->groupBy('users.id', 'users.name', 'users.email')
            ->orderBy('active_tickets', 'asc')
            ->first();
    }

    /**
     * Get or create asset from BMN
     */
    protected function getOrCreateAsset(string $kodeBarang, string $nup, string $location): ?AssetBmn
    {
        // Check if asset already exists
        $asset = AssetBmn::where('kode_barang', $kodeBarang)
            ->where('nup', $nup)
            ->first();
        
        if ($asset) {
            return $asset;
        }
        
        // Get from master
        $master = BmnMaster::where('kode_barang', $kodeBarang)
            ->where('nup', $nup)
            ->first();
        
        if (!$master) {
            return null;
        }
        
        // Create new asset
        return AssetBmn::create([
            'bmn_master_id' => $master->id,
            'kode_barang' => $master->kode_barang,
            'nup' => $master->nup,
            'nama_barang' => $master->nama_barang,
            'merk' => $master->merk,
            'tipe_barang' => $master->tipe_barang,
            'lokasi' => $location,
            'status_operasional' => 'Aktif',
        ]);
    }

    /**
     * Get merk from master BMN
     */
    protected function getMerkFromMaster(string $kodeBarang, string $nup): ?string
    {
        $master = BmnMaster::where('kode_barang', $kodeBarang)
            ->where('nup', $nup)
            ->first();
        
        return $master?->merk;
    }

    /**
     * Store ticket attachments
     */
    protected function storeAttachments(int $ticketId, array $files, int $uploaderId): void
    {
        foreach ($files as $file) {
            $path = $file->store('ticket-attachments', 'public');
            
            TicketAttachment::create([
                'ticket_id' => $ticketId,
                'file_path' => $path,
                'file_name' => $file->getClientOriginalName(),
                'mime_type' => $file->getMimeType(),
                'size_bytes' => $file->getSize(),
                'uploaded_by' => $uploaderId,
            ]);
        }
    }
}
