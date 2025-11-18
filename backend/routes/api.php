<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\DiagnosisController;
use App\Http\Controllers\Api\WorkOrderController;
use App\Http\Controllers\Api\ZoomController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\AssetController;
use App\Http\Controllers\Api\AssetControlCardController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\UnitController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\BmnMasterController;
use App\Http\Controllers\Api\ReportController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    
    // ==================== AUTH ROUTES ====================
    Route::prefix('auth')->group(function () {
        Route::get('/profile', [AuthController::class, 'profile']);
        Route::patch('/profile', [AuthController::class, 'updateProfile']);
        Route::post('/avatar', [AuthController::class, 'updateAvatar']);
        Route::delete('/avatar', [AuthController::class, 'deleteAvatar']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/logout-all', [AuthController::class, 'logoutAll']);
        Route::post('/change-password', [AuthController::class, 'changePassword']);
    });

    // ==================== DASHBOARD ROUTES ====================
    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/dashboard/activities', [DashboardController::class, 'recentActivities']);

    // ==================== TICKET ROUTES ====================
    Route::prefix('tickets')->group(function () {
        Route::get('/', [TicketController::class, 'index']);
        Route::get('/statistics', [TicketController::class, 'statistics']);
        Route::get('/{ticket}', [TicketController::class, 'show']);
        
        // Create tickets (pegawai role)
        Route::middleware('role:pegawai,admin_layanan,super_admin')->group(function () {
            Route::post('/repair', [TicketController::class, 'storeRepair']);
            Route::post('/zoom', [TicketController::class, 'storeZoom']);
        });
        
        // Update & cancel ticket (requester only, before assigned)
        Route::patch('/{ticket}', [TicketController::class, 'update']);
        Route::post('/{ticket}/cancel', [TicketController::class, 'cancel']);
        
        // Attachments
        Route::get('/{ticket}/attachments/{attachment}/download', [TicketController::class, 'downloadAttachment']);
        Route::post('/{ticket}/attachments', [TicketController::class, 'addAttachments']);
        Route::delete('/{ticket}/attachments/{attachment}', [TicketController::class, 'deleteAttachment']);
        
        // Ticket management (admin_layanan only)
        Route::middleware('role:admin_layanan,super_admin')->group(function () {
            Route::post('/{ticket}/assign', [TicketController::class, 'assign']);
            Route::post('/{ticket}/close', [TicketController::class, 'close']);
            Route::get('/recommend/technician', [TicketController::class, 'recommendedTechnician']);
        });
        
        // Comments (all authenticated users can comment)
        Route::get('/{ticket}/comments', [CommentController::class, 'index']);
        Route::post('/{ticket}/comments', [CommentController::class, 'store']);
        Route::delete('/{ticket}/comments/{comment}', [CommentController::class, 'destroy']);
    });

    // ==================== DIAGNOSIS ROUTES (TEKNISI) ====================
    Route::middleware('role:teknisi,admin_layanan,super_admin')->group(function () {
        Route::prefix('tickets/{ticket}')->group(function () {
            Route::post('/diagnosis', [DiagnosisController::class, 'store']);
            Route::get('/diagnosis', [DiagnosisController::class, 'show']);
        });
    });

    // ==================== WORK ORDER ROUTES ====================
    Route::prefix('work-orders')->group(function () {
        Route::get('/', [WorkOrderController::class, 'index']);
        Route::get('/statistics', [WorkOrderController::class, 'statistics']);
        Route::get('/{workOrder}', [WorkOrderController::class, 'show']);
        
        // Admin Penyedia only
        Route::middleware('role:admin_penyedia,super_admin')->group(function () {
            Route::patch('/{workOrder}/status', [WorkOrderController::class, 'updateStatus']);
            Route::patch('/{workOrder}/vendor', [WorkOrderController::class, 'updateVendor']);
        });
    });

    // ==================== ZOOM BOOKING ROUTES ====================
    Route::prefix('zoom')->group(function () {
        Route::get('/bookings', [ZoomController::class, 'index']);
        Route::get('/bookings/statistics', [ZoomController::class, 'statistics']);
        Route::get('/bookings/{booking}', [ZoomController::class, 'show']);
        Route::get('/available-accounts', [ZoomController::class, 'availableAccounts']);
        
        // Admin Layanan only
        Route::middleware('role:admin_layanan,super_admin')->group(function () {
            Route::post('/bookings/{booking}/approve', [ZoomController::class, 'approve']);
            Route::post('/bookings/{booking}/reject', [ZoomController::class, 'reject']);
        });
        
        // Super Admin only
        Route::middleware('role:super_admin')->group(function () {
            Route::get('/accounts', [ZoomController::class, 'accounts']);
        });
    });

    // ==================== ASSET ROUTES ====================
    Route::prefix('assets')->group(function () {
        Route::get('/', [AssetController::class, 'index']);
        Route::get('/{asset}', [AssetController::class, 'show']);
        Route::get('/search/bmn', [AssetController::class, 'searchBmn']);
        
        // Admin Layanan only
        Route::middleware('role:admin_layanan,super_admin')->group(function () {
            Route::post('/promote', [AssetController::class, 'promote']);
        });
    });

    // ==================== USER MANAGEMENT (SUPER ADMIN) ====================
    Route::middleware('role:super_admin')->prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index']);
        Route::post('/', [UserController::class, 'store']);
        Route::get('/stats', [UserController::class, 'stats']);
        Route::get('/roles', [UserController::class, 'roles']);
        Route::get('/technicians', [UserController::class, 'technicians']);
        Route::get('/{user}', [UserController::class, 'show']);
        Route::patch('/{user}', [UserController::class, 'update']);
        Route::patch('/{user}/status', [UserController::class, 'updateStatus']);
        Route::post('/{user}/suspend', [UserController::class, 'suspend']);
        Route::post('/{user}/activate', [UserController::class, 'activate']);
        Route::post('/{user}/avatar', [UserController::class, 'uploadAvatar']);
        Route::delete('/{user}', [UserController::class, 'destroy']);
        Route::post('/{user}/reset-password', [AuthController::class, 'resetPassword']);
    });

    // ==================== NOTIFICATION ROUTES ====================
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('/unread-count', [NotificationController::class, 'unreadCount']);
        Route::post('/{notification}/read', [NotificationController::class, 'markAsRead']);
        Route::post('/read-all', [NotificationController::class, 'markAllAsRead']);
    });

    // ==================== MASTER DATA ROUTES ====================
    Route::prefix('units')->group(function () {
        Route::get('/', [UnitController::class, 'index']);
        Route::get('/{unit}', [UnitController::class, 'show']);
        
        // Super Admin only
        Route::middleware('role:super_admin')->group(function () {
            Route::post('/', [UnitController::class, 'store']);
            Route::patch('/{unit}', [UnitController::class, 'update']);
            Route::delete('/{unit}', [UnitController::class, 'destroy']);
        });
    });

    // BMN Master Management (Admin Layanan & Super Admin)
    Route::middleware('role:admin_layanan,super_admin')->prefix('bmn-master')->group(function () {
        Route::get('/', [BmnMasterController::class, 'index']);
        Route::get('/stats', [BmnMasterController::class, 'stats']);
        Route::post('/', [BmnMasterController::class, 'store']);
        Route::post('/import', [BmnMasterController::class, 'import']);
        Route::get('/{bmnMaster}', [BmnMasterController::class, 'show']);
        Route::patch('/{bmnMaster}', [BmnMasterController::class, 'update']);
        Route::delete('/{bmnMaster}', [BmnMasterController::class, 'destroy']);
    });

    // Assets BMN alias (for frontend consistency)
    Route::middleware('role:admin_layanan,super_admin')->prefix('assets-bmn')->group(function () {
        Route::get('/stats', [BmnMasterController::class, 'stats']);
    });

    // BMN Validation (accessible by all authenticated users for ticket creation)
    Route::prefix('bmn')->group(function () {
        Route::get('/validate', [BmnMasterController::class, 'validate']);
        Route::get('/search', [BmnMasterController::class, 'search']);
    });

    // ==================== AUDIT LOGS ====================
    Route::prefix('audit-logs')->group(function () {
        Route::get('/my-logs', [AuditLogController::class, 'myLogs']);
        
        // Admin only
        Route::middleware('role:admin_layanan,super_admin')->group(function () {
            Route::get('/', [AuditLogController::class, 'index']);
            Route::get('/statistics', [AuditLogController::class, 'statistics']);
            Route::get('/{entityType}/{entityId}', [AuditLogController::class, 'entity']);
        });
    });

    // ==================== ASSET CONTROL CARDS ====================
    Route::prefix('control-cards')->group(function () {
        // View control cards
        Route::get('/entries', [AssetControlCardController::class, 'entries']);
        Route::get('/entries/{entry}', [AssetControlCardController::class, 'showEntry']);
        Route::get('/assets/{asset}', [AssetControlCardController::class, 'show']);
        Route::get('/statistics', [AssetControlCardController::class, 'statistics']);
        
        // Admin Penyedia only - Create & manage entries
        Route::middleware('role:admin_penyedia,super_admin')->group(function () {
            Route::post('/work-orders/{workOrder}/entries', [AssetControlCardController::class, 'storeEntry']);
            Route::patch('/entries/{entry}', [AssetControlCardController::class, 'updateEntry']);
            Route::delete('/entries/{entry}', [AssetControlCardController::class, 'destroyEntry']);
        });
    });

    // ==================== REPORTS & EXPORTS ====================
    Route::middleware('role:admin_layanan,admin_penyedia,super_admin')->prefix('reports')->group(function () {
        Route::get('/summary', [ReportController::class, 'summary']);
        Route::get('/tickets', [ReportController::class, 'tickets']);
        Route::get('/work-orders', [ReportController::class, 'workOrders']);
        Route::get('/zoom-bookings', [ReportController::class, 'zoomBookings']);
        Route::get('/technician-performance', [ReportController::class, 'technicianPerformance']);
        Route::post('/export-tickets', [ReportController::class, 'exportTickets']);
    });
});
