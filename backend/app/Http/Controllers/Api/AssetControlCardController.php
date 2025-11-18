<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AssetControlCardResource;
use App\Http\Resources\AssetControlCardEntryResource;
use App\Models\AssetControlCard;
use App\Models\AssetControlCardEntry;
use App\Models\AssetBmn;
use App\Models\WorkOrder;
use App\Services\AuditService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AssetControlCardController extends Controller
{
    protected AuditService $auditService;

    public function __construct(AuditService $auditService)
    {
        $this->auditService = $auditService;
    }

    /**
     * Get asset control card by asset
     */
    public function show(AssetBmn $asset)
    {
        $card = AssetControlCard::with([
            'asset',
            'entries.ticket',
            'entries.workOrder.spareparts',
            'entries.spareparts'
        ])
        ->where('asset_id', $asset->id)
        ->first();

        if (!$card) {
            return response()->json([
                'message' => 'Kartu kendali belum dibuat untuk aset ini',
            ], 404);
        }

        return response()->json([
            'data' => new AssetControlCardResource($card),
        ]);
    }

    /**
     * Create control card entry for completed work order
     */
    public function storeEntry(Request $request, WorkOrder $workOrder)
    {
        // Validate work order status
        if ($workOrder->type === 'sparepart' && $workOrder->status !== 'delivered') {
            return response()->json([
                'message' => 'Work order sparepart harus berstatus delivered untuk mengisi kartu kendali',
            ], 422);
        }

        if (in_array($workOrder->type, ['vendor', 'license']) && $workOrder->status !== 'completed') {
            return response()->json([
                'message' => 'Work order vendor/license harus berstatus completed untuk mengisi kartu kendali',
            ], 422);
        }

        // Validate ticket has asset
        $ticket = $workOrder->ticket;
        if (!$ticket->asset_id) {
            return response()->json([
                'message' => 'Tiket belum terhubung ke aset BMN',
            ], 422);
        }

        $validated = $request->validate([
            'vendor_name' => 'nullable|string|max:150',
            'vendor_ref' => 'nullable|string|max:100',
            'spareparts' => 'nullable|array',
            'spareparts.*.name' => 'required|string|max:150',
            'spareparts.*.quantity' => 'required|integer|min:1',
            'spareparts.*.unit' => 'required|in:unit,paket,lisensi',
            'spareparts.*.remarks' => 'nullable|string|max:255',
        ]);

        return DB::transaction(function () use ($workOrder, $ticket, $validated, $request) {
            // Get or create control card
            $card = AssetControlCard::firstOrCreate(
                ['asset_id' => $ticket->asset_id],
                ['created_at' => now()]
            );

            // Create entry
            $entry = AssetControlCardEntry::create([
                'card_id' => $card->id,
                'ticket_id' => $ticket->id,
                'work_order_id' => $workOrder->id,
                'vendor_name' => $validated['vendor_name'] ?? null,
                'vendor_ref' => $validated['vendor_ref'] ?? null,
                'created_by' => $request->user()->id,
            ]);

            // Add spareparts if any
            if (!empty($validated['spareparts'])) {
                foreach ($validated['spareparts'] as $sparepart) {
                    $entry->spareparts()->create([
                        'name' => $sparepart['name'],
                        'quantity' => $sparepart['quantity'],
                        'unit' => $sparepart['unit'],
                        'remarks' => $sparepart['remarks'] ?? null,
                    ]);
                }
            }

            // Audit log
            $this->auditService->log(
                $request->user()->id,
                'control_card_entry_created',
                'AssetControlCardEntry',
                $entry->id,
                "Created control card entry for WO #{$workOrder->id}"
            );

            return response()->json([
                'message' => 'Berhasil mengisi kartu kendali',
                'data' => new AssetControlCardEntryResource($entry->load(['spareparts', 'workOrder', 'ticket'])),
            ], 201);
        });
    }

    /**
     * Get all control card entries with filters
     */
    public function entries(Request $request)
    {
        $query = AssetControlCardEntry::with([
            'card.asset',
            'ticket',
            'workOrder',
            'spareparts'
        ]);

        // Filter by asset
        if ($request->filled('asset_id')) {
            $query->whereHas('card', function ($q) use ($request) {
                $q->where('asset_id', $request->asset_id);
            });
        }

        // Filter by date range
        if ($request->filled('start_date')) {
            $query->whereDate('created_at', '>=', $request->start_date);
        }
        if ($request->filled('end_date')) {
            $query->whereDate('created_at', '<=', $request->end_date);
        }

        $entries = $query->orderBy('created_at', 'desc')
            ->paginate($request->per_page ?? 15);

        return response()->json([
            'data' => AssetControlCardEntryResource::collection($entries),
            'meta' => [
                'current_page' => $entries->currentPage(),
                'total' => $entries->total(),
                'per_page' => $entries->perPage(),
            ],
        ]);
    }

    /**
     * Get single control card entry
     */
    public function showEntry(AssetControlCardEntry $entry)
    {
        $entry->load([
            'card.asset',
            'ticket.requester',
            'workOrder.providerAdmin',
            'spareparts'
        ]);

        return response()->json([
            'data' => new AssetControlCardEntryResource($entry),
        ]);
    }

    /**
     * Update control card entry
     */
    public function updateEntry(Request $request, AssetControlCardEntry $entry)
    {
        $validated = $request->validate([
            'vendor_name' => 'nullable|string|max:150',
            'vendor_ref' => 'nullable|string|max:100',
            'spareparts' => 'nullable|array',
            'spareparts.*.name' => 'required|string|max:150',
            'spareparts.*.quantity' => 'required|integer|min:1',
            'spareparts.*.unit' => 'required|in:unit,paket,lisensi',
            'spareparts.*.remarks' => 'nullable|string|max:255',
        ]);

        return DB::transaction(function () use ($entry, $validated) {
            $oldData = $entry->toArray();

            // Update entry
            $entry->update([
                'vendor_name' => $validated['vendor_name'] ?? $entry->vendor_name,
                'vendor_ref' => $validated['vendor_ref'] ?? $entry->vendor_ref,
            ]);

            // Update spareparts if provided
            if (isset($validated['spareparts'])) {
                // Delete old spareparts
                $entry->spareparts()->delete();

                // Add new spareparts
                foreach ($validated['spareparts'] as $sparepart) {
                    $entry->spareparts()->create([
                        'name' => $sparepart['name'],
                        'quantity' => $sparepart['quantity'],
                        'unit' => $sparepart['unit'],
                        'remarks' => $sparepart['remarks'] ?? null,
                    ]);
                }
            }

            // Audit log
            $this->auditService->log(
                auth()->id(),
                'control_card_entry_updated',
                'AssetControlCardEntry',
                $entry->id,
                "Updated control card entry"
            );

            return response()->json([
                'message' => 'Berhasil mengupdate entri kartu kendali',
                'data' => new AssetControlCardEntryResource($entry->load(['spareparts', 'workOrder', 'ticket'])),
            ]);
        });
    }

    /**
     * Delete control card entry
     */
    public function destroyEntry(AssetControlCardEntry $entry)
    {
        return DB::transaction(function () use ($entry) {
            $entryData = $entry->toArray();

            $entry->delete();

            // Audit log
            $this->auditService->log(
                auth()->id(),
                'control_card_entry_deleted',
                'AssetControlCardEntry',
                $entry->id,
                "Deleted control card entry"
            );

            return response()->json([
                'message' => 'Berhasil menghapus entri kartu kendali',
            ]);
        });
    }

    /**
     * Get control card statistics
     */
    public function statistics(Request $request)
    {
        $stats = [
            'total_cards' => AssetControlCard::count(),
            'total_entries' => AssetControlCardEntry::count(),
            'recent_entries' => AssetControlCardEntry::with(['card.asset', 'ticket', 'workOrder'])
                ->orderBy('created_at', 'desc')
                ->limit(10)
                ->get(),
        ];

        return response()->json([
            'data' => $stats,
        ]);
    }
}
