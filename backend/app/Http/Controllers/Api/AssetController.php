<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AssetBmnResource;
use App\Models\AssetBmn;
use App\Models\BmnMaster;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AssetController extends Controller
{
    /**
     * Get all assets
     */
    public function index(Request $request): JsonResponse
    {
        $query = AssetBmn::with('bmnMaster');

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('kode_barang', 'like', "%{$search}%")
                  ->orWhere('nup', 'like', "%{$search}%")
                  ->orWhere('nama_barang', 'like', "%{$search}%");
            });
        }

        $assets = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => AssetBmnResource::collection($assets),
            'meta' => [
                'current_page' => $assets->currentPage(),
                'total' => $assets->total(),
                'per_page' => $assets->perPage(),
            ],
        ]);
    }

    /**
     * Show asset detail with repair history
     */
    public function show(AssetBmn $asset): JsonResponse
    {
        $asset->load([
            'bmnMaster',
            'tickets.requester',
            'tickets.diagnosis',
            'tickets.workOrders',
            'controlCard.entries.spareparts',
        ]);

        return response()->json([
            'success' => true,
            'data' => new AssetBmnResource($asset),
        ]);
    }

    /**
     * Search BMN Master (for validation when creating ticket)
     */
    public function searchBmn(Request $request): JsonResponse
    {
        $request->validate([
            'kode_barang' => 'required|string',
            'nup' => 'required|string',
        ]);

        $bmn = BmnMaster::where('kode_barang', $request->kode_barang)
            ->where('nup', $request->nup)
            ->first();

        if (!$bmn) {
            return response()->json([
                'success' => false,
                'message' => 'Barang tidak ditemukan di database BMN',
            ], 404);
        }

        // Check if already in assets
        $asset = AssetBmn::where('kode_barang', $request->kode_barang)
            ->where('nup', $request->nup)
            ->first();

        return response()->json([
            'success' => true,
            'data' => [
                'bmn_master' => $bmn,
                'asset' => $asset ? new AssetBmnResource($asset) : null,
                'is_in_assets' => (bool) $asset,
            ],
        ]);
    }

    /**
     * Promote BMN to Asset (Admin Layanan)
     */
    public function promote(Request $request): JsonResponse
    {
        $request->validate([
            'kode_barang' => 'required|string',
            'nup' => 'required|string',
            'lokasi' => 'required|string|max:150',
        ]);

        // Check if already exists in assets
        $exists = AssetBmn::where('kode_barang', $request->kode_barang)
            ->where('nup', $request->nup)
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Barang sudah ada di daftar aset',
            ], 400);
        }

        // Get from master
        $master = BmnMaster::where('kode_barang', $request->kode_barang)
            ->where('nup', $request->nup)
            ->first();

        if (!$master) {
            return response()->json([
                'success' => false,
                'message' => 'Barang tidak ditemukan di BMN Master',
            ], 404);
        }

        // Create asset
        $asset = AssetBmn::create([
            'bmn_master_id' => $master->id,
            'kode_barang' => $master->kode_barang,
            'nup' => $master->nup,
            'nama_barang' => $master->nama_barang,
            'merk' => $master->merk,
            'tipe_barang' => $master->tipe_barang,
            'lokasi' => $request->lokasi,
            'status_operasional' => 'Aktif',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Barang berhasil dipromosikan ke daftar aset',
            'data' => new AssetBmnResource($asset),
        ], 201);
    }
}
