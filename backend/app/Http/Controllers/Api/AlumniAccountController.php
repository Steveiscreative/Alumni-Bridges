<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Account\UpdatePasswordRequest;
use App\Http\Requests\Account\UpdateProfileRequest;
use App\Http\Resources\AlumniAccountResource;
use App\Models\Legacy\Alumnus;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class AlumniAccountController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $alumnus = $request->user('web')->load('socialMedia');

        return response()->json([
            'data' => (new AlumniAccountResource($alumnus))->resolve(),
        ]);
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        /** @var Alumnus $alumnus */
        $alumnus = $request->user('web');
        $validated = $request->validated();

        DB::transaction(function () use ($alumnus, $validated): void {
            $alumnus->update(collect($validated)->only([
                'first_name',
                'last_name',
                'street',
                'city',
                'state',
                'zip_code',
                'email',
                'telephone',
            ])->all());
            $alumnus->socialMedia()->updateOrCreate(
                ['student_id' => $alumnus->student_id],
                collect($validated)->only([
                    'twitter',
                    'facebook',
                    'linkedin',
                ])->all(),
            );
        });

        return response()->json([
            'data' => (new AlumniAccountResource($alumnus->fresh('socialMedia')))->resolve(),
        ]);
    }

    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        /** @var Alumnus $alumnus */
        $alumnus = $request->user('web');
        $alumnus->forceFill([
            'pwd' => Hash::make((string) $request->validated('password')),
        ])->save();

        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        Auth::forgetGuards();

        return response()->json([
            'message' => 'Password updated. Sign in again with your new password.',
        ]);
    }
}
