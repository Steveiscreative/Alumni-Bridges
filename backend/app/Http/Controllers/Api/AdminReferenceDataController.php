<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Legacy\Alumnus;
use App\Models\Legacy\Degree;
use App\Models\Legacy\Department;
use Closure;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminReferenceDataController extends Controller
{
    public function index(string $type): JsonResponse
    {
        [$model, $column] = $this->definition($type);
        $usageColumn = $column === 'degree' ? 'degree' : 'department';

        $items = $model::query()
            ->orderBy($column)
            ->get()
            ->map(fn (Model $item) => [
                'id' => $item->getKey(),
                'name' => $item->getAttribute($column),
                'usage_count' => Alumnus::query()
                    ->where($usageColumn, $item->getAttribute($column))
                    ->count(),
            ]);

        return response()->json(['data' => $items]);
    }

    public function store(Request $request, string $type): JsonResponse
    {
        [$model, $column] = $this->definition($type);
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                $this->uniqueValueRule($model, $column),
            ],
        ]);

        $item = $model::query()->create([
            $column => trim((string) $validated['name']),
        ]);

        return response()->json([
            'data' => [
                'id' => $item->getKey(),
                'name' => $item->getAttribute($column),
                'usage_count' => 0,
            ],
        ], 201);
    }

    public function update(Request $request, string $type, int $id): JsonResponse
    {
        [$model, $column] = $this->definition($type);
        $item = $model::query()->findOrFail($id);
        $oldValue = (string) $item->getAttribute($column);
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
                $this->uniqueValueRule($model, $column, $item->getKey()),
            ],
        ]);
        $newValue = trim((string) $validated['name']);

        DB::transaction(function () use ($item, $column, $oldValue, $newValue): void {
            Alumnus::query()
                ->where($column, $oldValue)
                ->update([$column => $newValue]);
            $item->forceFill([$column => $newValue])->save();
        });

        return response()->json([
            'data' => [
                'id' => $item->getKey(),
                'name' => $newValue,
                'usage_count' => Alumnus::query()->where($column, $newValue)->count(),
            ],
        ]);
    }

    public function destroy(string $type, int $id): JsonResponse
    {
        [$model, $column] = $this->definition($type);
        $item = $model::query()->findOrFail($id);
        $usageCount = Alumnus::query()
            ->where($column, $item->getAttribute($column))
            ->count();

        if ($usageCount > 0) {
            throw ValidationException::withMessages([
                'name' => "This value is used by {$usageCount} alumni records and cannot be deleted.",
            ])->status(409);
        }

        $item->delete();

        return response()->json(status: 204);
    }

    /**
     * @return array{class-string<Model>, string}
     */
    private function definition(string $type): array
    {
        return match ($type) {
            'degrees' => [Degree::class, 'degree'],
            'departments' => [Department::class, 'department'],
            default => abort(404),
        };
    }

    /**
     * @param  class-string<Model>  $model
     */
    private function uniqueValueRule(string $model, string $column, ?int $ignoreId = null): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) use ($model, $column, $ignoreId): void {
            $exists = $model::query()
                ->whereRaw("LOWER({$column}) = ?", [strtolower(trim((string) $value))])
                ->when($ignoreId, fn ($query) => $query->whereKeyNot($ignoreId))
                ->exists();

            if ($exists) {
                $fail('This value already exists.');
            }
        };
    }
}
