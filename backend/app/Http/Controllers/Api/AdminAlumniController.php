<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreAlumnusRequest;
use App\Http\Resources\AdminAlumnusResource;
use App\Models\Legacy\Alumnus;
use App\Models\Legacy\Degree;
use App\Models\Legacy\Department;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAlumniController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:255'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'between:1,50'],
        ]);

        $query = Alumnus::query();
        $search = trim((string) ($validated['q'] ?? ''));

        if ($search !== '') {
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('student_id', 'like', "%{$search}%");
            });
        }

        $paginator = $query
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->paginate((int) ($validated['per_page'] ?? 15))
            ->withQueryString();

        return response()->json([
            'data' => AdminAlumnusResource::collection($paginator->items())->resolve(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'options' => [
                'degrees' => Degree::query()->orderBy('degree')->pluck('degree'),
                'departments' => Department::query()->orderBy('department')->pluck('department'),
            ],
        ]);
    }

    public function show(Alumnus $alumnus): JsonResponse
    {
        return response()->json([
            'data' => (new AdminAlumnusResource($alumnus))->resolve(),
            'options' => [
                'degrees' => Degree::query()->orderBy('degree')->pluck('degree'),
                'departments' => Department::query()->orderBy('department')->pluck('department'),
            ],
        ]);
    }

    public function store(StoreAlumnusRequest $request): JsonResponse
    {
        $alumnus = Alumnus::query()->create([
            ...$request->validated(),
            'role_id' => 1,
            'donation_total' => 0,
            'pwd' => null,
        ]);

        return response()->json([
            'data' => (new AdminAlumnusResource($alumnus))->resolve(),
        ], 201);
    }

    public function update(StoreAlumnusRequest $request, Alumnus $alumnus): JsonResponse
    {
        $alumnus->update($request->validated());

        return response()->json([
            'data' => (new AdminAlumnusResource($alumnus->fresh()))->resolve(),
        ]);
    }
}
