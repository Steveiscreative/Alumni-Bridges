<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AlumniIndexRequest;
use App\Http\Resources\AlumnusResource;
use App\Models\Legacy\Alumnus;
use App\Models\Legacy\Degree;
use App\Models\Legacy\Department;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Schema;

class AlumniDirectoryController extends Controller
{
    public function index(AlumniIndexRequest $request): JsonResponse
    {
        if (! Schema::hasTable('alumni')) {
            return response()->json([
                'message' => 'The legacy alumni schema is not configured.',
                'code' => 'LEGACY_SCHEMA_MISSING',
            ], 503);
        }

        $viewerStudentId = $request->user('web')?->student_id;
        $query = Alumnus::query()
            ->select([
                'id',
                'student_id',
                'first_name',
                'last_name',
                'city',
                'state',
                'degree',
                'department',
                'graduation_year',
            ])
            ->with('socialMedia:id,student_id,twitter,facebook,linkedin');

        if (Schema::hasTable('community_privacy')) {
            $query->with('privacy')->where(function ($privacyQuery) use ($viewerStudentId): void {
                $privacyQuery
                    ->whereDoesntHave('privacy')
                    ->orWhereHas(
                        'privacy',
                        fn ($query) => $query->where('discoverable', true),
                    );

                if ($viewerStudentId !== null) {
                    $privacyQuery->orWhere('student_id', $viewerStudentId);
                }
            });
        }

        if ($request->filled('q')) {
            foreach (preg_split('/\s+/', trim((string) $request->string('q'))) ?: [] as $term) {
                $query->where(function ($nameQuery) use ($term): void {
                    $nameQuery
                        ->where('first_name', 'like', "%{$term}%")
                        ->orWhere('last_name', 'like', "%{$term}%");
                });
            }
        }

        $query
            ->when($request->filled('department'), fn ($builder) => $builder->where('department', $request->string('department')))
            ->when($request->filled('degree'), fn ($builder) => $builder->where('degree', $request->string('degree')))
            ->when(
                $request->filled('graduation_year'),
                fn ($builder) => $builder->where('graduation_year', $request->integer('graduation_year')),
            );

        $paginator = $query
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->paginate($request->integer('per_page', 12))
            ->withQueryString();

        return response()->json([
            'data' => AlumnusResource::collection($paginator->items())->resolve(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'filters' => [
                'departments' => Department::query()->orderBy('department')->pluck('department'),
                'degrees' => Degree::query()->orderBy('degree')->pluck('degree'),
                'graduation_years' => Alumnus::query()
                    ->whereNotNull('graduation_year')
                    ->distinct()
                    ->orderByDesc('graduation_year')
                    ->pluck('graduation_year'),
            ],
        ]);
    }
}
