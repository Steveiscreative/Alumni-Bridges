<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAdminRequest;
use App\Http\Resources\AdminAccountResource;
use App\Models\Legacy\Admin;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AdminAccountController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => AdminAccountResource::collection(
                Admin::query()->orderBy('last_name')->orderBy('first_name')->get(),
            )->resolve(),
            'roles' => $this->roles(),
        ]);
    }

    public function show(Admin $admin): JsonResponse
    {
        return response()->json([
            'data' => (new AdminAccountResource($admin))->resolve(),
            'roles' => $this->roles(),
        ]);
    }

    public function store(StoreAdminRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $admin = Admin::query()->create([
            'email' => $validated['email'],
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'role_id' => $validated['role_id'],
            'pwd' => Hash::make($validated['password']),
        ]);

        return response()->json([
            'data' => (new AdminAccountResource($admin))->resolve(),
        ], 201);
    }

    public function update(StoreAdminRequest $request, Admin $admin): JsonResponse
    {
        $validated = $request->validated();
        $actor = $request->user('admin');

        if ($actor->is($admin) && (int) $validated['role_id'] < 3) {
            throw ValidationException::withMessages([
                'role_id' => 'You cannot remove your own administrator access.',
            ]);
        }

        if (
            $admin->role_id >= 3
            && (int) $validated['role_id'] < 3
            && Admin::query()->where('role_id', '>=', 3)->count() === 1
        ) {
            throw ValidationException::withMessages([
                'role_id' => 'At least one administrator account must remain.',
            ]);
        }

        $changes = [
            'email' => $validated['email'],
            'first_name' => $validated['first_name'],
            'last_name' => $validated['last_name'],
            'role_id' => $validated['role_id'],
        ];
        if (! empty($validated['password'])) {
            $changes['pwd'] = Hash::make($validated['password']);
        }

        $admin->update($changes);

        return response()->json([
            'data' => (new AdminAccountResource($admin->fresh()))->resolve(),
        ]);
    }

    public function destroy(Request $request, Admin $admin): JsonResponse
    {
        if ($request->user('admin')->is($admin)) {
            throw ValidationException::withMessages([
                'account' => 'You cannot delete your own staff account.',
            ])->status(409);
        }

        if (
            $admin->role_id >= 3
            && Admin::query()->where('role_id', '>=', 3)->count() === 1
        ) {
            throw ValidationException::withMessages([
                'account' => 'At least one administrator account must remain.',
            ])->status(409);
        }

        $admin->delete();

        return response()->json(status: 204);
    }

    /**
     * @return array<int, array{id: int, name: string}>
     */
    private function roles(): array
    {
        return [
            ['id' => 2, 'name' => 'Staff'],
            ['id' => 3, 'name' => 'Administrator'],
        ];
    }
}
