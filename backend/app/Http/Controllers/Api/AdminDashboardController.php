<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Legacy\Admin;
use App\Models\Legacy\Alumnus;
use App\Models\Legacy\Donation;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Schema;

class AdminDashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        if (! Schema::hasTable('alumni') || ! Schema::hasTable('admin')) {
            return response()->json([
                'message' => 'The legacy administration schema is not configured.',
                'code' => 'LEGACY_ADMIN_SCHEMA_MISSING',
            ], 503);
        }

        $recentAlumni = Alumnus::query()
            ->select([
                'id',
                'student_id',
                'first_name',
                'last_name',
                'email',
                'department',
                'graduation_year',
            ])
            ->latest('id')
            ->limit(6)
            ->get();

        return response()->json([
            'data' => [
                'alumni_count' => Alumnus::query()->count(),
                'admin_count' => Admin::query()->count(),
                'donation_count' => Schema::hasTable('donations')
                    ? Donation::query()->count()
                    : 0,
                'recent_alumni' => $recentAlumni,
            ],
        ]);
    }
}
