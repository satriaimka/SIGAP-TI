<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Unit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UnitController extends Controller
{
    /**
     * Get all units
     */
    public function index(): JsonResponse
    {
        $units = Unit::all();

        return response()->json([
            'success' => true,
            'data' => $units,
        ]);
    }

    /**
     * Create new unit (Super Admin only)
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:150|unique:units,name',
            'description' => 'nullable|string',
        ]);

        $unit = Unit::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Unit berhasil dibuat',
            'data' => $unit,
        ], 201);
    }

    /**
     * Show unit detail
     */
    public function show(Unit $unit): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => $unit,
        ]);
    }

    /**
     * Update unit (Super Admin only)
     */
    public function update(Request $request, Unit $unit): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'sometimes|string|max:150|unique:units,name,' . $unit->id,
            'description' => 'nullable|string',
        ]);

        $unit->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Unit berhasil diupdate',
            'data' => $unit,
        ]);
    }

    /**
     * Delete unit (Super Admin only)
     */
    public function destroy(Unit $unit): JsonResponse
    {
        // Check if unit has users
        if ($unit->users()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Unit tidak bisa dihapus karena masih memiliki user',
            ], 400);
        }

        $unit->delete();

        return response()->json([
            'success' => true,
            'message' => 'Unit berhasil dihapus',
        ]);
    }
}
