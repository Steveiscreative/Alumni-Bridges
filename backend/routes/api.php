<?php

use App\Http\Controllers\Api\AdminAccountController;
use App\Http\Controllers\Api\AdminAlumniController;
use App\Http\Controllers\Api\AdminAlumniImportController;
use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\AdminDashboardController;
use App\Http\Controllers\Api\AdminDonationController;
use App\Http\Controllers\Api\AdminGivingReportController;
use App\Http\Controllers\Api\AdminGivingReportExportController;
use App\Http\Controllers\Api\AdminReferenceDataController;
use App\Http\Controllers\Api\AlumniAccountController;
use App\Http\Controllers\Api\AlumniActivationController;
use App\Http\Controllers\Api\AlumniConnectionController;
use App\Http\Controllers\Api\AlumniDirectoryController;
use App\Http\Controllers\Api\AlumniPasswordResetController;
use App\Http\Controllers\Api\AlumniProfileController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CommunityPrivacyController;
use App\Http\Controllers\Api\HealthController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', HealthController::class);
    Route::get('/alumni', [AlumniDirectoryController::class, 'index']);

    Route::prefix('community')->middleware('auth:web')->group(function (): void {
        Route::get('/privacy', [CommunityPrivacyController::class, 'show']);
        Route::put('/privacy', [CommunityPrivacyController::class, 'update']);
        Route::get('/alumni/{alumnus}', [AlumniProfileController::class, 'show']);
        Route::get('/connections', [AlumniConnectionController::class, 'index']);
        Route::post('/connections', [AlumniConnectionController::class, 'store']);
        Route::patch('/connections/{connection}/accept', [AlumniConnectionController::class, 'accept']);
        Route::delete('/connections/{connection}', [AlumniConnectionController::class, 'destroy']);
    });

    Route::prefix('auth')->group(function (): void {
        Route::post('/activation/request', [AlumniActivationController::class, 'request'])
            ->middleware('throttle:5,1');
        Route::post('/activation/confirm', [AlumniActivationController::class, 'confirm'])
            ->middleware('throttle:10,1');
        Route::post('/password-reset/request', [AlumniPasswordResetController::class, 'request'])
            ->middleware('throttle:5,1');
        Route::post('/password-reset/confirm', [AlumniPasswordResetController::class, 'confirm'])
            ->middleware('throttle:10,1');
        Route::post('/login', [AuthController::class, 'store'])
            ->middleware('throttle:5,1');
        Route::get('/session', [AuthController::class, 'show'])
            ->middleware('auth:web');
        Route::delete('/session', [AuthController::class, 'destroy'])
            ->middleware('auth:web');
    });

    Route::prefix('account')->middleware('auth:web')->group(function (): void {
        Route::get('/', [AlumniAccountController::class, 'show']);
        Route::patch('/', [AlumniAccountController::class, 'update']);
        Route::put('/password', [AlumniAccountController::class, 'updatePassword']);
    });

    Route::prefix('admin')->group(function (): void {
        Route::post('/auth/login', [AdminAuthController::class, 'store'])
            ->middleware('throttle:5,1');
        Route::get('/auth/session', [AdminAuthController::class, 'show'])
            ->middleware('auth:admin');
        Route::delete('/auth/session', [AdminAuthController::class, 'destroy'])
            ->middleware('auth:admin');
        Route::get('/dashboard', AdminDashboardController::class)
            ->middleware(['auth:admin', 'admin.role']);
        Route::apiResource('alumni', AdminAlumniController::class)
            ->except('destroy')
            ->middleware(['auth:admin', 'admin.role']);
        Route::post('alumni-import/preview', [AdminAlumniImportController::class, 'preview'])
            ->middleware(['auth:admin', 'admin.role']);
        Route::post('alumni-import', [AdminAlumniImportController::class, 'store'])
            ->middleware(['auth:admin', 'admin.role']);
        Route::get('reference-data/{type}', [AdminReferenceDataController::class, 'index'])
            ->middleware(['auth:admin', 'admin.role'])
            ->whereIn('type', ['degrees', 'departments']);
        Route::post('reference-data/{type}', [AdminReferenceDataController::class, 'store'])
            ->middleware(['auth:admin', 'admin.role'])
            ->whereIn('type', ['degrees', 'departments']);
        Route::patch('reference-data/{type}/{id}', [AdminReferenceDataController::class, 'update'])
            ->middleware(['auth:admin', 'admin.role'])
            ->whereIn('type', ['degrees', 'departments']);
        Route::delete('reference-data/{type}/{id}', [AdminReferenceDataController::class, 'destroy'])
            ->middleware(['auth:admin', 'admin.role'])
            ->whereIn('type', ['degrees', 'departments']);
        Route::apiResource('staff', AdminAccountController::class)
            ->parameters(['staff' => 'admin'])
            ->middleware(['auth:admin', 'admin.super']);
        Route::get('donations', [AdminDonationController::class, 'index'])
            ->middleware(['auth:admin', 'admin.role']);
        Route::post('donations', [AdminDonationController::class, 'store'])
            ->middleware(['auth:admin', 'admin.role']);
        Route::get('reports/giving', AdminGivingReportController::class)
            ->middleware(['auth:admin', 'admin.role']);
        Route::get('reports/giving/export', AdminGivingReportExportController::class)
            ->middleware(['auth:admin', 'admin.role']);
    });
});
