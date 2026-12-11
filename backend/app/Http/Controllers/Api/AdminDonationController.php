<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreDonationRequest;
use App\Models\Legacy\Alumnus;
use App\Models\Legacy\Donation;
use App\Models\Legacy\PaymentType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminDonationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'year' => ['nullable', 'integer', 'between:1900,2200'],
            'q' => ['nullable', 'string', 'max:255'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'between:1,50'],
        ]);

        $query = DB::table('alumni_donations')
            ->join('alumni', 'alumni_donations.student_id', '=', 'alumni.student_id')
            ->join('donations', 'alumni_donations.donation_id', '=', 'donations.id')
            ->select([
                'donations.id',
                'donations.payment_type',
                'donations.donation_amount',
                'donations.date_donated',
                'alumni.student_id',
                'alumni.first_name',
                'alumni.last_name',
                'alumni.department',
            ])
            ->when(
                isset($validated['year']),
                fn ($builder) => $builder->whereYear('donations.date_donated', $validated['year']),
            )
            ->when(
                filled($validated['q'] ?? null),
                fn ($builder) => $builder->where(function ($searchQuery) use ($validated): void {
                    $term = trim((string) $validated['q']);
                    $searchQuery
                        ->where('alumni.first_name', 'like', "%{$term}%")
                        ->orWhere('alumni.last_name', 'like', "%{$term}%")
                        ->orWhere('alumni.student_id', 'like', "%{$term}%");
                }),
            );

        $summary = (clone $query)
            ->select([])
            ->selectRaw('COALESCE(SUM(donations.donation_amount), 0) AS total_amount')
            ->selectRaw('COUNT(*) AS donation_count')
            ->first();

        $paginator = $query
            ->orderByDesc('donations.date_donated')
            ->orderByDesc('donations.id')
            ->paginate((int) ($validated['per_page'] ?? 15))
            ->withQueryString();

        return response()->json([
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
            'summary' => [
                'donation_count' => (int) ($summary->donation_count ?? 0),
                'total_amount' => (string) ($summary->total_amount ?? '0.00'),
            ],
            'options' => [
                'payment_types' => PaymentType::query()
                    ->orderBy('payment_type')
                    ->pluck('payment_type'),
                'years' => Donation::query()
                    ->orderByDesc('date_donated')
                    ->get(['date_donated'])
                    ->map(fn (Donation $donation) => $donation->date_donated->year)
                    ->unique()
                    ->values(),
            ],
        ]);
    }

    public function store(StoreDonationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $result = DB::transaction(function () use ($validated): Donation {
            $alumnus = Alumnus::query()
                ->where('student_id', $validated['student_id'])
                ->lockForUpdate()
                ->firstOrFail();
            $paymentType = PaymentType::query()
                ->whereRaw('LOWER(payment_type) = ?', [strtolower($validated['payment_type'])])
                ->value('payment_type');

            $donation = Donation::query()->create([
                'payment_type' => $paymentType,
                'donation_amount' => $validated['donation_amount'],
                'date_donated' => $validated['date_donated'],
            ]);
            DB::table('alumni_donations')->insert([
                'student_id' => $alumnus->student_id,
                'donation_id' => $donation->id,
            ]);

            $alumnus->forceFill([
                'donation_total' => DB::table('alumni_donations')
                    ->join('donations', 'alumni_donations.donation_id', '=', 'donations.id')
                    ->where('alumni_donations.student_id', $alumnus->student_id)
                    ->sum('donations.donation_amount'),
            ])->save();

            return $donation;
        });

        return response()->json([
            'data' => [
                'id' => $result->id,
                'student_id' => (int) $validated['student_id'],
                'payment_type' => $result->payment_type,
                'donation_amount' => $result->donation_amount,
                'date_donated' => $result->date_donated->toDateString(),
            ],
        ], 201);
    }
}
