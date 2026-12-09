<?php

namespace App\Http\Controllers\Api;

use App\Auth\AdminPasswordAuthenticator;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminLoginRequest;
use App\Http\Resources\AdminUserResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AdminAuthController extends Controller
{
    public function store(
        AdminLoginRequest $request,
        AdminPasswordAuthenticator $authenticator,
    ): JsonResponse {
        if (! $request->hasSession()) {
            return response()->json([
                'message' => 'A stateful browser session is required.',
            ], 403);
        }

        $admin = $authenticator->attempt(
            (string) $request->validated('email'),
            (string) $request->validated('password'),
        );

        if (! $admin) {
            return response()->json([
                'message' => 'The provided credentials are invalid.',
            ], 401);
        }

        Auth::guard('web')->logout();
        Auth::guard('admin')->login($admin);
        $request->session()->regenerate();

        return response()->json([
            'data' => (new AdminUserResource($admin))->resolve(),
        ]);
    }

    public function show(Request $request): JsonResponse
    {
        return response()->json([
            'data' => (new AdminUserResource($request->user('admin')))->resolve(),
        ]);
    }

    public function destroy(Request $request): JsonResponse
    {
        Auth::guard('admin')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        Auth::forgetGuards();

        return response()->json(status: 204);
    }
}
