<?php

namespace App\Http\Controllers\Api;

use App\Auth\LegacyPasswordAuthenticator;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\AuthUserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function store(
        LoginRequest $request,
        LegacyPasswordAuthenticator $authenticator,
    ): JsonResponse {
        if (! $request->hasSession()) {
            return response()->json([
                'message' => 'A stateful browser session is required.',
            ], 403);
        }

        $alumnus = $authenticator->attempt(
            (string) $request->validated('identifier'),
            (string) $request->validated('password'),
        );

        if (! $alumnus) {
            return response()->json([
                'message' => 'The provided credentials are invalid.',
            ], 401);
        }

        Auth::guard('admin')->logout();
        Auth::guard('web')->login($alumnus);
        $request->session()->regenerate();

        return response()->json([
            'data' => (new AuthUserResource($alumnus))->resolve(),
        ]);
    }

    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'data' => (new AuthUserResource($request->user()))->resolve(),
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        Auth::forgetGuards();

        return response()->json(status: 204);
    }
}
