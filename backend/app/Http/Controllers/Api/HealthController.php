<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class HealthController extends Controller
{
    public function __invoke(): JsonResponse
    {
        try {
            DB::selectOne('SELECT 1');
            $database = 'ok';
        } catch (QueryException) {
            $database = 'unavailable';
        }

        return response()->json([
            'status' => $database === 'ok' ? 'ok' : 'degraded',
            'service' => config('app.name'),
            'version' => '1.0',
            'database' => $database,
        ], $database === 'ok' ? 200 : 503);
    }
}
