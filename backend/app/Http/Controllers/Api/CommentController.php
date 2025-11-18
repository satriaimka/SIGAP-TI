<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Http\Resources\TicketCommentResource;
use App\Models\Ticket;
use App\Models\TicketComment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class CommentController extends Controller
{
    /**
     * Get all comments for a ticket
     */
    public function index(Request $request, Ticket $ticket): JsonResponse
    {
        // Check if user has access to this ticket
        if (!$this->userCanAccessTicket($request->user(), $ticket)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak memiliki akses ke tiket ini',
            ], 403);
        }

        $comments = $ticket->comments()
            ->with('user')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => TicketCommentResource::collection($comments),
        ]);
    }

    /**
     * Store new comment
     */
    public function store(StoreCommentRequest $request, Ticket $ticket): JsonResponse
    {
        // Check if user has access to this ticket
        if (!$this->userCanAccessTicket($request->user(), $ticket)) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak dapat menambahkan komentar pada tiket ini',
            ], 403);
        }

        $data = [
            'ticket_id' => $ticket->id,
            'user_id' => $request->user()->id,
            'comment' => $request->comment,
        ];

        // Handle attachment if provided
        if ($request->hasFile('attachment')) {
            $path = $request->file('attachment')->store('comment-attachments', 'public');
            $data['attachment_path'] = $path;
        }

        $comment = TicketComment::create($data);

        return response()->json([
            'success' => true,
            'message' => 'Komentar berhasil ditambahkan',
            'data' => new TicketCommentResource($comment->load('user')),
        ], 201);
    }

    /**
     * Delete comment (only comment owner or admin)
     */
    public function destroy(Request $request, Ticket $ticket, TicketComment $comment): JsonResponse
    {
        // Check if user owns the comment or is admin
        if ($comment->user_id !== $request->user()->id && 
            !$request->user()->hasAnyRole(['admin_layanan', 'super_admin'])) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        // Delete attachment file if exists
        if ($comment->attachment_path) {
            Storage::disk('public')->delete($comment->attachment_path);
        }

        $comment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Komentar berhasil dihapus',
        ]);
    }

    /**
     * Check if user can access this ticket
     * Only requester, assignee, provider admin (if has WO), admin_layanan, and super_admin can access
     */
    private function userCanAccessTicket($user, Ticket $ticket): bool
    {
        // Super admin and admin layanan can access all tickets
        if ($user->hasAnyRole(['super_admin', 'admin_layanan'])) {
            return true;
        }

        // Requester (pembuat ticket) can access
        if ($ticket->requester_id === $user->id) {
            return true;
        }

        // Assignee (teknisi yang ditugaskan) can access
        if ($ticket->assignee_id === $user->id) {
            return true;
        }

        // Provider admin can access if assigned to ticket
        if ($ticket->provider_admin_id === $user->id) {
            return true;
        }

        // Provider admin can access if assigned to any work order of this ticket
        if ($user->hasRole('admin_penyedia') && $ticket->workOrders()->where('provider_admin_id', $user->id)->exists()) {
            return true;
        }

        return false;
    }
}
