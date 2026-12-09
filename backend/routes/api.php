<?php

use App\Http\Controllers\Api\AlumniDirectoryController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HealthController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', HealthController::class);
    Route::get('/alumni', [AlumniDirectoryController::class, 'index']);

    Route::prefix('auth')->group(function (): void {
        Route::post('/login', [AuthController::class, 'store'])
            ->middleware('throttle:5,1');
        Route::get('/session', [AuthController::class, 'show'])
            ->middleware('auth:web');
        Route::delete('/session', [AuthController::class, 'destroy'])
            ->middleware('auth:web');
    });
});
