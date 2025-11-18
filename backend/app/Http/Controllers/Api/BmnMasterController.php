<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BmnMaster;
use App\Models\AssetBmn;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BmnMasterController extends Controller
{
    /**
     * Get all BMN master data
     */
    public function index(Request $request): JsonResponse
    {
        $query = BmnMaster::query();

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('kode_barang', 'like', "%{$search}%")
                  ->orWhere('nup', 'like', "%{$search}%")
                  ->orWhere('nama_barang', 'like', "%{$search}%")
                  ->orWhere('merk', 'like', "%{$search}%");
            });
        }

        $items = $query->latest()->paginate($request->get('per_page', 20));

        return response()->json([
            'success' => true,
            'data' => $items->items(),
            'meta' => [
                'current_page' => $items->currentPage(),
                'total' => $items->total(),
                'per_page' => $items->perPage(),
            ],
        ]);
    }

    /**
     * Create BMN master item
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'kode_barang' => 'required|string|max:100',
            'nup' => 'required|string|max:50',
            'nama_barang' => 'required|string|max:200',
            'merk' => 'nullable|string|max:100',
            'tipe_barang' => 'nullable|string|max:100',
        ]);

        // Check duplicate
        $exists = BmnMaster::where('kode_barang', $validated['kode_barang'])
            ->where('nup', $validated['nup'])
            ->exists();

        if ($exists) {
            return response()->json([
                'success' => false,
                'message' => 'Barang dengan KB dan NUP ini sudah ada',
            ], 400);
        }

        $item = BmnMaster::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data BMN berhasil ditambahkan',
            'data' => $item,
        ], 201);
    }

    /**
     * Show BMN master item
     */
    public function show(BmnMaster $bmnMaster): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $bmnMaster,
        ]);
    }

    /**
     * Update BMN master item
     */
    public function update(Request $request, BmnMaster $bmnMaster): JsonResponse
    {
        $validated = $request->validate([
            'nama_barang' => 'sometimes|string|max:200',
            'merk' => 'nullable|string|max:100',
            'tipe_barang' => 'nullable|string|max:100',
        ]);

        $bmnMaster->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Data BMN berhasil diupdate',
            'data' => $bmnMaster,
        ]);
    }

    /**
     * Delete BMN master item
     */
    public function destroy(BmnMaster $bmnMaster): JsonResponse
    {
        // Check if used in assets
        if ($bmnMaster->assets()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Data BMN tidak bisa dihapus karena sudah digunakan di aset',
            ], 400);
        }

        $bmnMaster->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data BMN berhasil dihapus',
        ]);
    }

    /**
     * Import BMN data from Excel
     */
    public function import(Request $request): JsonResponse
    {
        $request->validate([
            'file' => 'required|file|mimes:csv,xlsx,xls',
        ]);

        // TODO: Implement Excel import logic
        // You can use maatwebsite/excel package

        return response()->json([
            'success' => true,
            'message' => 'Import BMN akan diproses',
        ]);
    }

    /**
     * BMN statistics
     */
    public function stats(): JsonResponse
    {
        $totalAssets = BmnMaster::count();
        $conditionBaik = BmnMaster::where('kondisi', 'baik')->count();
        $conditionRusakRingan = BmnMaster::where('kondisi', 'rusak_ringan')->count();
        $conditionRusakBerat = BmnMaster::where('kondisi', 'rusak_berat')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total_assets' => $totalAssets,
                'condition_baik' => $conditionBaik,
                'condition_rusak_ringan' => $conditionRusakRingan,
                'condition_rusak_berat' => $conditionRusakBerat,
            ],
        ]);
    }

    /**
     * Validate BMN by kode_barang and NUP
     * Cek di bmn_master dulu, kalau tidak ada cek di assets_bmn
     */
    public function validate(Request $request): JsonResponse
    {
        $request->validate([
            'kode_barang' => 'required|string',
            'nup' => 'required|string',
        ]);

        $kodeBarang = $request->kode_barang;
        $nup = $request->nup;

        // Cek di bmn_master terlebih dahulu
        $bmnMaster = BmnMaster::where('kode_barang', $kodeBarang)
            ->where('nup', $nup)
            ->first();

        if ($bmnMaster) {
            return response()->json([
                'success' => true,
                'data' => [
                    'valid' => true,
                    'data' => [
                        'id' => $bmnMaster->id,
                        'kode_barang' => $bmnMaster->kode_barang,
                        'nup' => $bmnMaster->nup,
                        'nama_barang' => $bmnMaster->nama_barang,
                        'merk' => $bmnMaster->merk,
                        'tipe_barang' => $bmnMaster->tipe_barang,
                        'ruangan' => $bmnMaster->ruangan,
                        'kondisi' => $bmnMaster->kondisi,
                        'status_operasional' => $bmnMaster->status_operasional,
                        'source' => 'bmn_master',
                    ],
                    'message' => 'Barang ditemukan di BMN Master',
                ],
            ]);
        }

        // Jika tidak ada di bmn_master, cek di assets_bmn
        $assetBmn = AssetBmn::where('kode_barang', $kodeBarang)
            ->where('nup', $nup)
            ->first();

        if ($assetBmn) {
            return response()->json([
                'success' => true,
                'data' => [
                    'valid' => true,
                    'data' => [
                        'id' => $assetBmn->id,
                        'kode_barang' => $assetBmn->kode_barang,
                        'nup' => $assetBmn->nup,
                        'nama_barang' => $assetBmn->nama_barang,
                        'merk' => $assetBmn->merk,
                        'tipe_barang' => $assetBmn->tipe_barang,
                        'lokasi' => $assetBmn->lokasi,
                        'status_operasional' => $assetBmn->status_operasional,
                        'source' => 'assets_bmn',
                    ],
                    'message' => 'Barang ditemukan di Asset BMN',
                ],
            ]);
        }

        // Tidak ditemukan di kedua tabel
        return response()->json([
            'success' => true,
            'data' => [
                'valid' => false,
                'message' => 'Kode Barang dan NUP tidak ditemukan. Pastikan data sudah terdaftar di BMN Master.',
            ],
        ]);
    }

    /**
     * Search BMN by keyword (kode_barang, nup, nama_barang)
     */
    public function search(Request $request): JsonResponse
    {
        $query = $request->get('q', '');
        
        if (strlen($query) < 2) {
            return response()->json([
                'success' => true,
                'data' => [],
            ]);
        }

        $results = BmnMaster::where(function($q) use ($query) {
            $q->where('kode_barang', 'like', "%{$query}%")
              ->orWhere('nup', 'like', "%{$query}%")
              ->orWhere('nama_barang', 'like', "%{$query}%");
        })
        ->limit(10)
        ->get(['id', 'kode_barang', 'nup', 'nama_barang', 'merk', 'tipe_barang']);

        return response()->json([
            'success' => true,
            'data' => $results,
        ]);
    }
}
