<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminGivingReportExportController extends Controller
{
    public function __invoke(Request $request): StreamedResponse
    {
        $validated = $request->validate([
            'year' => ['nullable', 'integer', 'between:1900,2200'],
        ]);
        $year = (int) ($validated['year'] ?? now()->year);
        $filename = "alumni-giving-{$year}.csv";

        return response()->streamDownload(function () use ($year): void {
            $output = fopen('php://output', 'w');
            if ($output === false) {
                return;
            }

            fputcsv($output, [
                'Student ID',
                'Donor',
                'Department',
                'Graduating Class',
                'Donation Date',
                'Payment Type',
                'Amount',
            ]);

            DB::table('alumni_donations')
                ->join('alumni', 'alumni_donations.student_id', '=', 'alumni.student_id')
                ->join('donations', 'alumni_donations.donation_id', '=', 'donations.id')
                ->whereYear('donations.date_donated', $year)
                ->orderBy('donations.date_donated')
                ->select([
                    'alumni.student_id',
                    'alumni.first_name',
                    'alumni.last_name',
                    'alumni.department',
                    'alumni.graduation_year',
                    'donations.date_donated',
                    'donations.payment_type',
                    'donations.donation_amount',
                ])
                ->chunk(500, function ($rows) use ($output): void {
                    foreach ($rows as $row) {
                        fputcsv($output, [
                            $row->student_id,
                            $this->spreadsheetSafe("{$row->first_name} {$row->last_name}"),
                            $this->spreadsheetSafe((string) ($row->department ?? '')),
                            $row->graduation_year,
                            $row->date_donated,
                            $this->spreadsheetSafe((string) $row->payment_type),
                            number_format((float) $row->donation_amount, 2, '.', ''),
                        ]);
                    }
                });

            fclose($output);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function spreadsheetSafe(string $value): string
    {
        if ($value !== '' && str_contains("=+-@\t\r", $value[0])) {
            return "'".$value;
        }

        return $value;
    }
}
