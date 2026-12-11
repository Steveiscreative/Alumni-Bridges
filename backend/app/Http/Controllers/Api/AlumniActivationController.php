<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ConfirmActivationRequest;
use App\Http\Requests\Auth\RequestActivationRequest;
use App\Mail\AlumniActivation;
use App\Models\Legacy\AlumniActivationToken;
use App\Models\Legacy\Alumnus;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AlumniActivationController extends Controller
{
    public function request(RequestActivationRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $alumnus = Alumnus::query()
            ->where('student_id', $validated['student_id'])
            ->whereNull('pwd')
            ->whereRaw('LOWER(email) = ?', [strtolower($validated['email'])])
            ->first();

        if ($alumnus) {
            $token = Str::random(64);

            DB::transaction(function () use ($alumnus, $token): void {
                AlumniActivationToken::query()
                    ->where('student_id', $alumnus->student_id)
                    ->delete();
                AlumniActivationToken::query()->create([
                    'student_id' => $alumnus->student_id,
                    'token_hash' => hash('sha256', $token),
                    'expires_at' => now()->addHour(),
                ]);
            });

            $url = rtrim((string) config('app.frontend_url'), '/')
                .'/activate/confirm?token='.$token;
            Mail::to($alumnus->email)->send(new AlumniActivation(
                $alumnus->first_name,
                $url,
            ));
        }

        return response()->json([
            'message' => 'If those details match an inactive alumni account, an activation email has been sent.',
        ], 202);
    }

    public function confirm(ConfirmActivationRequest $request): JsonResponse
    {
        $hash = hash('sha256', (string) $request->validated('token'));
        $activation = AlumniActivationToken::query()
            ->where('token_hash', $hash)
            ->whereNull('used_at')
            ->where('expires_at', '>', now())
            ->first();

        if (! $activation) {
            throw ValidationException::withMessages([
                'token' => 'This activation link is invalid or expired. Request a new one.',
            ]);
        }

        DB::transaction(function () use ($activation, $request): void {
            $alumnus = Alumnus::query()
                ->where('student_id', $activation->student_id)
                ->whereNull('pwd')
                ->lockForUpdate()
                ->firstOrFail();

            $alumnus->forceFill([
                'pwd' => Hash::make((string) $request->validated('password')),
            ])->save();
            AlumniActivationToken::query()
                ->where('student_id', $activation->student_id)
                ->update(['used_at' => now()]);
        });

        return response()->json([
            'message' => 'Account activated. Sign in with your new password.',
        ]);
    }
}
