<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Legacy\Donation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class AdminGivingReportController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'year' => ['nullable', 'integer', 'between:1900,2200'],
        ]);
        $year = (int) ($validated['year'] ?? now()->year);

        $rows = DB::table('alumni_donations')
            ->join('alumni', 'alumni_donations.student_id', '=', 'alumni.student_id')
            ->join('donations', 'alumni_donations.donation_id', '=', 'donations.id')
            ->whereYear('donations.date_donated', $year)
            ->select([
                'donations.donation_amount',
                'donations.date_donated',
                'donations.payment_type',
                'alumni.student_id',
                'alumni.first_name',
                'alumni.last_name',
                'alumni.department',
                'alumni.graduation_year',
            ])
            ->get()
            ->map(fn ($row) => [
                'amount' => (float) $row->donation_amount,
                'month' => Carbon::parse($row->date_donated)->month,
                'payment_type' => $row->payment_type ?: 'Unspecified',
                'student_id' => (int) $row->student_id,
                'name' => trim("{$row->first_name} {$row->last_name}"),
                'department' => $row->department ?: 'Unspecified',
                'graduation_year' => $row->graduation_year
                    ? (string) $row->graduation_year
                    : 'Unknown class',
            ]);

        $totalAmount = $rows->sum('amount');

        return response()->json([
            'year' => $year,
            'summary' => [
                'donation_count' => $rows->count(),
                'total_amount' => number_format($totalAmount, 2, '.', ''),
                'donor_count' => $rows->pluck('student_id')->unique()->count(),
                'average_gift' => $rows->isEmpty()
                    ? '0.00'
                    : number_format($totalAmount / $rows->count(), 2, '.', ''),
            ],
            'monthly' => collect(range(1, 12))->map(fn (int $month) => [
                'month' => $month,
                'label' => Carbon::create($year, $month)->format('M'),
                'total' => number_format(
                    $rows->where('month', $month)->sum('amount'),
                    2,
                    '.',
                    '',
                ),
            ])->values(),
            'by_payment_type' => $this->groupTotals($rows, 'payment_type'),
            'by_department' => $this->groupTotals($rows, 'department'),
            'by_class' => $this->groupTotals($rows, 'graduation_year'),
            'top_donors' => $rows
                ->groupBy('student_id')
                ->map(fn ($gifts, $studentId) => [
                    'student_id' => (int) $studentId,
                    'name' => $gifts->first()['name'],
                    'gift_count' => $gifts->count(),
                    'total' => number_format($gifts->sum('amount'), 2, '.', ''),
                ])
                ->sortByDesc(fn ($donor) => (float) $donor['total'])
                ->take(5)
                ->values(),
            'options' => [
                'years' => collect([$year])
                    ->merge(
                        Donation::query()
                            ->orderByDesc('date_donated')
                            ->get(['date_donated'])
                            ->map(fn (Donation $donation) => $donation->date_donated->year),
                    )
                    ->unique()
                    ->sortDesc()
                    ->values(),
            ],
        ]);
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $rows
     * @return Collection<int, array{label: string, count: int, total: string}>
     */
    private function groupTotals($rows, string $field)
    {
        return $rows
            ->groupBy($field)
            ->map(fn ($group, $label) => [
                'label' => (string) $label,
                'count' => $group->count(),
                'total' => number_format($group->sum('amount'), 2, '.', ''),
            ])
            ->sortByDesc(fn ($group) => (float) $group['total'])
            ->values();
    }
}
