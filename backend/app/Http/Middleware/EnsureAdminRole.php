<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminRole
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user('admin')?->role_id <= 1) {
            return response()->json(['message' => 'Insufficient staff permissions.'], 403);
        }

        return $next($request);
    }
}
