<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDiagnosisRequest;
use App\Http\Resources\TicketDiagnosisResource;
use App\Models\Ticket;
use App\Services\DiagnosisService;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;

class DiagnosisController extends Controller
{
    protected DiagnosisService $diagnosisService;
    protected AuditService $auditService;

    public function __construct(DiagnosisService $diagnosisService, AuditService $auditService)
    {
        $this->diagnosisService = $diagnosisService;
        $this->auditService = $auditService;
    }

    /**
     * Create diagnosis for ticket (Teknisi only)
     */
    public function store(StoreDiagnosisRequest $request, Ticket $ticket): JsonResponse
    {
        if ($ticket->type !== 'repair') {
            return response()->json([
                'success' => false,
                'message' => 'Diagnosis hanya untuk tiket perbaikan',
            ], 400);
        }

        if ($ticket->diagnosis) {
            return response()->json([
                'success' => false,
                'message' => 'Tiket ini sudah memiliki diagnosis',
            ], 400);
        }

        // Check if technician is assigned to this ticket
        if ($ticket->assignee_id !== $request->user()->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak ditugaskan untuk tiket ini',
            ], 403);
        }

        $diagnosis = $this->diagnosisService->createDiagnosis(
            $ticket,
            $request->validated(),
            $request->user()->id
        );

        // Log audit
        $this->auditService->logDiagnosisCreated($request->user()->id, $diagnosis);

        return response()->json([
            'success' => true,
            'message' => 'Diagnosis berhasil dibuat',
            'data' => new TicketDiagnosisResource($diagnosis),
        ], 201);
    }

    /**
     * Show diagnosis
     */
    public function show(Ticket $ticket): JsonResponse
    {
        if (!$ticket->diagnosis) {
            return response()->json([
                'success' => false,
                'message' => 'Diagnosis belum dibuat untuk tiket ini',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => new TicketDiagnosisResource($ticket->diagnosis->load('technician')),
        ]);
    }
}
