<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\AlumniImportService;
use App\Services\ImportValidationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class AdminAlumniImportController extends Controller
{
    public function preview(Request $request, AlumniImportService $service): JsonResponse
    {
        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:2048'],
        ]);

        try {
            $rows = $service->parse($validated['file']);
        } catch (RuntimeException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
            ], 422);
        }

        return response()->json($service->validateRows($rows));
    }

    public function store(Request $request, AlumniImportService $service): JsonResponse
    {
        $validated = $request->validate([
            'rows' => ['required', 'array', 'min:1', 'max:500'],
            'rows.*' => ['array'],
        ]);

        try {
            $created = $service->import($validated['rows']);
        } catch (ImportValidationException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
                'rows' => $exception->rows,
            ], 422);
        }

        return response()->json([
            'message' => "{$created} alumni records imported.",
            'created' => $created,
        ], 201);
    }
}
