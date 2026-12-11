<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ConfirmPasswordResetRequest;
use App\Http\Requests\Auth\RequestPasswordResetRequest;
use App\Mail\AlumniPasswordReset;
use App\Models\Legacy\AlumniPasswordResetToken;
use App\Models\Legacy\Alumnus;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AlumniPasswordResetController extends Controller
{
    public function request(RequestPasswordResetRequest $request): JsonResponse
    {
        $matches = Alumnus::query()
            ->whereNotNull('pwd')
            ->whereRaw('LOWER(email) = ?', [$request->validated('email')])
            ->limit(2)
            ->get();
        $alumnus = $matches->count() === 1 ? $matches->first() : null;

        if ($alumnus) {
            $token = Str::random(64);
            DB::transaction(function () use ($alumnus, $token): void {
                AlumniPasswordResetToken::query()
                    ->where('student_id', $alumnus->student_id)
                    ->delete();
                AlumniPasswordResetToken::query()->create([
                    'student_id' => $alumnus->student_id,
                    'token_hash' => hash('sha256', $token),
                    'expires_at' => now()->addMinutes(30),
                ]);
            });

            $url = rtrim((string) config('app.frontend_url'), '/')
                .'/reset-password?token='.$token;
            Mail::to($alumnus->email)->send(new AlumniPasswordReset(
                $alumnus->first_name,
                $url,
            ));
        }

        return response()->json([
            'message' => 'If that email belongs to an account, a password reset link has been sent.',
        ], 202);
    }

    public function confirm(ConfirmPasswordResetRequest $request): JsonResponse
    {
        $reset = AlumniPasswordResetToken::query()
            ->where('token_hash', hash('sha256', (string) $request->validated('token')))
            ->whereNull('used_at')
            ->where('expires_at', '>', now())
            ->first();

        if (! $reset) {
            throw ValidationException::withMessages([
                'token' => 'This password reset link is invalid or expired. Request a new one.',
            ]);
        }

        DB::transaction(function () use ($reset, $request): void {
            $alumnus = Alumnus::query()
                ->where('student_id', $reset->student_id)
                ->lockForUpdate()
                ->firstOrFail();
            $alumnus->forceFill([
                'pwd' => Hash::make((string) $request->validated('password')),
            ])->save();
            AlumniPasswordResetToken::query()
                ->where('student_id', $reset->student_id)
                ->update(['used_at' => now()]);
        });

        return response()->json([
            'message' => 'Password reset. Sign in with your new password.',
        ]);
    }
}
