<?php

namespace Tests\Feature;

use App\Models\Legacy\Admin;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AdminDonationTest extends TestCase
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
            $table->decimal('donation_total', 10, 2)->default(0);
        });
        Schema::create('valid_payment_type', function (Blueprint $table): void {
            $table->id();
            $table->string('payment_type', 150);
        });
        Schema::create('donations', function (Blueprint $table): void {
            $table->id();
            $table->string('payment_type', 150);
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
            'student_id' => 100001,
            'first_name' => 'Maya',
            'last_name' => 'Chen',
            'department' => 'Engineering',
            'donation_total' => 0,
        ]);
        DB::table('valid_payment_type')->insert(['payment_type' => 'Card']);
    }

    public function test_staff_can_record_a_donation_and_refresh_the_alumni_total(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->postJson('/api/v1/admin/donations', [
                'student_id' => 100001,
                'donation_amount' => 250.5,
                'payment_type' => ' card ',
                'date_donated' => '2025-09-15',
            ])
            ->assertCreated()
            ->assertJsonPath('data.payment_type', 'Card')
            ->assertJsonPath('data.student_id', 100001);

        $this->assertDatabaseHas('donations', [
            'payment_type' => 'Card',
            'donation_amount' => 250.5,
        ]);
        $this->assertDatabaseHas('alumni_donations', [
            'student_id' => 100001,
            'donation_id' => 1,
        ]);
        $this->assertDatabaseHas('alumni', [
            'student_id' => 100001,
            'donation_total' => 250.5,
        ]);
    }

    public function test_listing_returns_summary_and_filters_by_year(): void
    {
        $this->gift('2025-01-01', 100);
        $this->gift('2024-01-01', 75);

        $this->actingAs($this->admin, 'admin')
            ->getJson('/api/v1/admin/donations?year=2025')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('summary.donation_count', 1)
            ->assertJsonPath('summary.total_amount', '100')
            ->assertJsonPath('data.0.first_name', 'Maya')
            ->assertJsonPath('options.payment_types.0', 'Card')
            ->assertJsonPath('options.years.0', 2025);
    }

    public function test_invalid_donation_is_rejected_without_partial_records(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->postJson('/api/v1/admin/donations', [
                'student_id' => 999999,
                'donation_amount' => -1,
                'payment_type' => 'Unknown',
                'date_donated' => '2035-01-01',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors([
                'student_id',
                'donation_amount',
                'payment_type',
                'date_donated',
            ]);

        $this->assertDatabaseCount('donations', 0);
        $this->assertDatabaseCount('alumni_donations', 0);
    }

    private function gift(string $date, float $amount): void
    {
        $id = DB::table('donations')->insertGetId([
            'payment_type' => 'Card',
            'donation_amount' => $amount,
            'date_donated' => $date,
        ]);
        DB::table('alumni_donations')->insert([
            'student_id' => 100001,
            'donation_id' => $id,
        ]);
    }
}
