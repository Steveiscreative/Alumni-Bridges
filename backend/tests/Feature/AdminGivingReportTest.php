<?php

namespace Tests\Feature;

use App\Models\Legacy\Admin;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AdminGivingReportTest extends TestCase
{
    private Admin $admin;

    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('admin', function (Blueprint $table): void {
            $table->id();
            $table->string('email');
            $table->string('pwd', 64);
            $table->string('first_name');
            $table->string('last_name');
            $table->unsignedTinyInteger('role_id');
        });
        Schema::create('alumni', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->unique();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('department')->nullable();
            $table->unsignedSmallInteger('graduation_year')->nullable();
        });
        Schema::create('donations', function (Blueprint $table): void {
            $table->id();
            $table->string('payment_type');
            $table->decimal('donation_amount', 10, 2);
            $table->date('date_donated');
        });
        Schema::create('alumni_donations', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id');
            $table->unsignedBigInteger('donation_id');
        });

        $this->admin = Admin::query()->create([
            'email' => 'staff@example.test',
            'pwd' => 'hash',
            'first_name' => 'Staff',
            'last_name' => 'User',
            'role_id' => 2,
        ]);
        DB::table('alumni')->insert([
            [
                'student_id' => 100001,
                'first_name' => 'Maya',
                'last_name' => 'Chen',
                'department' => 'Engineering',
                'graduation_year' => 2019,
            ],
            [
                'student_id' => 100002,
                'first_name' => 'Jordan',
                'last_name' => 'Brooks',
                'department' => 'Business',
                'graduation_year' => 2017,
            ],
        ]);
        $this->gift(100001, 100, 'Card', '2025-01-10');
        $this->gift(100001, 250, 'Check', '2025-03-05');
        $this->gift(100002, 50, 'Card', '2025-03-20');
        $this->gift(100002, 500, 'Card', '2024-12-10');
    }

    public function test_report_aggregates_giving_for_the_selected_year(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->getJson('/api/v1/admin/reports/giving?year=2025')
            ->assertOk()
            ->assertJsonPath('summary.donation_count', 3)
            ->assertJsonPath('summary.total_amount', '400.00')
            ->assertJsonPath('summary.donor_count', 2)
            ->assertJsonPath('summary.average_gift', '133.33')
            ->assertJsonPath('monthly.0.total', '100.00')
            ->assertJsonPath('monthly.2.total', '300.00')
            ->assertJsonPath('by_payment_type.0.label', 'Check')
            ->assertJsonPath('by_payment_type.0.total', '250.00')
            ->assertJsonPath('top_donors.0.student_id', 100001)
            ->assertJsonPath('top_donors.0.total', '350.00');
    }

    public function test_report_returns_zero_state_and_all_months(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->getJson('/api/v1/admin/reports/giving?year=2023')
            ->assertOk()
            ->assertJsonPath('summary.donation_count', 0)
            ->assertJsonPath('summary.total_amount', '0.00')
            ->assertJsonCount(12, 'monthly')
            ->assertJsonPath('monthly.11.label', 'Dec')
            ->assertJsonPath('monthly.11.total', '0.00');
    }

    public function test_report_can_export_giving_as_csv_without_formula_injection(): void
    {
        DB::table('donations')
            ->where('id', 1)
            ->update(['payment_type' => '=IMPORTDATA("https://invalid.example")']);

        $response = $this->actingAs($this->admin, 'admin')
            ->get('/api/v1/admin/reports/giving/export?year=2025')
            ->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8')
            ->assertHeader(
                'content-disposition',
                'attachment; filename=alumni-giving-2025.csv',
            );

        $csv = $response->streamedContent();
        $this->assertStringContainsString('"Student ID",Donor,Department', $csv);
        $this->assertStringContainsString("'=IMPORTDATA", $csv);
        $this->assertStringContainsString('Maya Chen', $csv);
    }

    private function gift(int $studentId, float $amount, string $paymentType, string $date): void
    {
        $donationId = DB::table('donations')->insertGetId([
            'payment_type' => $paymentType,
            'donation_amount' => $amount,
            'date_donated' => $date,
        ]);
        DB::table('alumni_donations')->insert([
            'student_id' => $studentId,
            'donation_id' => $donationId,
        ]);
    }
}
