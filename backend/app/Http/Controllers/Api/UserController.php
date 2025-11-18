<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class UserController extends Controller
{
    /**
     * Get all users (Super Admin only)
     */
    public function index(Request $request): JsonResponse
    {
        $query = User::with(['roles', 'unit']);

        // Search by name or email
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Filter by role
        if ($request->has('role') && $request->role) {
            $query->whereHas('roles', fn($q) => $q->where('name', $request->role));
        }

        // Filter by status
        if ($request->has('status') && $request->status && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Filter by unit
        if ($request->has('unit_id')) {
            $query->where('unit_id', $request->unit_id);
        }

        $users = $query->latest()->paginate($request->get('per_page', 15));

        return response()->json([
            'success' => true,
            'data' => UserResource::collection($users)->resolve(),
            'current_page' => $users->currentPage(),
            'last_page' => $users->lastPage(),
            'per_page' => $users->perPage(),
            'total' => $users->total(),
        ]);
    }

    /**
     * Create new user (Super Admin only)
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        // Handle unit - if unit name is provided, find or create it
        $unitId = $request->unit_id;
        if (!$unitId && $request->unit) {
            $unit = \App\Models\Unit::firstOrCreate(
                ['name' => $request->unit],
                ['name' => $request->unit]
            );
            $unitId = $unit->id;
        }

        $user = User::create([
            'unit_id' => $unitId,
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'phone' => $request->phone,
            'status' => $request->status ?? 'active',
            'created_by' => $request->user()->id,
        ]);

        // Attach roles - support both role_ids and role names
        if ($request->has('role_ids')) {
            $user->roles()->attach($request->role_ids);
        } elseif ($request->has('roles')) {
            $roleIds = Role::whereIn('name', $request->roles)->pluck('id');
            $user->roles()->attach($roleIds);
        }

        return response()->json([
            'success' => true,
            'message' => 'User berhasil dibuat',
            'data' => new UserResource($user->load(['roles', 'unit'])),
        ], 201);
    }

    /**
     * Show user detail
     */
    public function show(User $user): JsonResponse
    {
        $user->load(['roles', 'unit', 'creator']);

        return response()->json([
            'success' => true,
            'data' => new UserResource($user),
        ]);
    }

    /**
     * Update user (Super Admin only)
     */
    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'unit_id' => 'nullable|exists:units,id',
            'name' => 'sometimes|string|max:150',
            'email' => 'sometimes|email|unique:users,email,' . $user->id,
            'phone' => 'nullable|string|max:50',
            'status' => 'sometimes|in:active,suspended',
            'role_ids' => 'sometimes|array',
            'role_ids.*' => 'exists:roles,id',
        ]);

        if (isset($validated['role_ids'])) {
            $user->roles()->sync($validated['role_ids']);
            unset($validated['role_ids']);
        }

        $user->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil diupdate',
            'data' => new UserResource($user->load(['roles', 'unit'])),
        ]);
    }

    /**
     * Upload avatar for user (Super Admin only)
     */
    public function uploadAvatar(Request $request, User $user): JsonResponse
    {
        $request->validate([
            'avatar' => 'required|image|mimes:jpg,jpeg,png|max:2048',
        ]);

        // Delete old avatar if exists
        if ($user->avatar_url) {
            $oldPath = str_replace('/storage/', '', $user->avatar_url);
            if (Storage::disk('public')->exists($oldPath)) {
                Storage::disk('public')->delete($oldPath);
            }
        }

        // Store new avatar
        $path = $request->file('avatar')->store('avatars', 'public');
        $user->update(['avatar_url' => '/storage/' . $path]);

        return response()->json([
            'success' => true,
            'message' => 'Avatar berhasil diupload',
            'data' => new UserResource($user),
        ]);
    }

    /**
     * Suspend/activate user
     */
    public function updateStatus(Request $request, User $user): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:active,suspended',
        ]);

        $user->update(['status' => $request->status]);

        return response()->json([
            'success' => true,
            'message' => 'Status user berhasil diupdate',
            'data' => new UserResource($user),
        ]);
    }

    /**
     * Suspend user
     */
    public function suspend(User $user): JsonResponse
    {
        $user->update(['status' => 'suspended']);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil disuspend',
            'data' => new UserResource($user),
        ]);
    }

    /**
     * Activate user
     */
    public function activate(User $user): JsonResponse
    {
        $user->update(['status' => 'active']);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil diaktifkan',
            'data' => new UserResource($user),
        ]);
    }

    /**
     * Delete user
     */
    public function destroy(User $user): JsonResponse
    {
        // Prevent deleting self
        if ($user->id === request()->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Tidak dapat menghapus akun sendiri',
            ], 403);
        }

        $user->delete();

        return response()->json([
            'success' => true,
            'message' => 'User berhasil dihapus',
        ]);
    }

    /**
     * Get all roles
     */
    public function roles(): JsonResponse
    {
        $roles = Role::all();

        return response()->json([
            'success' => true,
            'data' => $roles,
        ]);
    }

    /**
     * Get user statistics
     */
    public function stats(): JsonResponse
    {
        $totalUsers = User::count();
        $activeUsers = User::where('status', 'active')->count();
        $suspendedUsers = User::where('status', 'suspended')->count();
        
        // Count users with multiple roles
        $multiRoleUsers = User::withCount('roles')
            ->having('roles_count', '>', 1)
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'total_users' => $totalUsers,
                'active_users' => $activeUsers,
                'suspended_users' => $suspendedUsers,
                'multi_role_users' => $multiRoleUsers,
            ],
        ]);
    }

    /**
     * Get technicians list (for assignment)
     */
    public function technicians(): JsonResponse
    {
        $technicians = User::whereHas('roles', fn($q) => $q->where('name', 'teknisi'))
            ->where('status', 'active')
            ->with('roles')
            ->get();

        return response()->json([
            'success' => true,
            'data' => UserResource::collection($technicians),
        ]);
    }
}
