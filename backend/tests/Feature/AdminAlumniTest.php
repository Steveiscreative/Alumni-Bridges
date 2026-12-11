<?php

namespace Tests\Feature;

use App\Models\Legacy\Admin;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AdminAlumniTest extends TestCase
{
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
        Schema::create('valid_degrees', function (Blueprint $table): void {
            $table->id();
            $table->string('degree');
        });
        Schema::create('valid_departments', function (Blueprint $table): void {
            $table->id();
            $table->string('department');
        });
        Schema::create('alumni', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->unique();
            $table->string('pwd', 64)->nullable();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('street')->nullable();
            $table->string('city')->nullable();
            $table->string('state', 2)->nullable();
            $table->string('zip_code', 15)->nullable();
            $table->string('email')->nullable();
            $table->string('telephone', 22)->nullable();
            $table->string('degree')->nullable();
            $table->string('department')->nullable();
            $table->unsignedSmallInteger('graduation_year')->nullable();
            $table->unsignedTinyInteger('role_id')->default(1);
            $table->decimal('donation_total', 10, 2)->default(0);
        });

        \DB::table('valid_degrees')->insert(['degree' => 'Bachelor of Science']);
        \DB::table('valid_departments')->insert(['department' => 'Engineering']);
    }

    public function test_staff_can_create_an_alumni_record_without_credentials(): void
    {
        $admin = $this->staff();

        $this->actingAs($admin, 'admin')
            ->postJson('/api/v1/admin/alumni', $this->validPayload())
            ->assertCreated()
            ->assertJsonPath('data.student_id', 100123)
            ->assertJsonPath('data.has_credentials', false)
            ->assertJsonMissing(['pwd']);

        $this->assertDatabaseHas('alumni', [
            'student_id' => 100123,
            'role_id' => 1,
            'donation_total' => 0,
        ]);
    }

    public function test_staff_can_update_without_overwriting_passwords(): void
    {
        $admin = $this->staff();
        $id = \DB::table('alumni')->insertGetId([
            ...$this->validPayload(),
            'pwd' => 'existing-hash',
            'role_id' => 1,
            'donation_total' => 25,
        ]);

        $payload = [
            ...$this->validPayload(),
            'city' => 'Seattle',
            'state' => 'wa',
            'email' => '  NEW@EXAMPLE.TEST ',
        ];

        $this->actingAs($admin, 'admin')
            ->patchJson("/api/v1/admin/alumni/{$id}", $payload)
            ->assertOk()
            ->assertJsonPath('data.city', 'Seattle')
            ->assertJsonPath('data.state', 'WA')
            ->assertJsonPath('data.email', 'new@example.test')
            ->assertJsonPath('data.has_credentials', true);

        $this->assertDatabaseHas('alumni', [
            'id' => $id,
            'pwd' => 'existing-hash',
            'donation_total' => 25,
        ]);
    }

    public function test_create_rejects_duplicate_identifiers_and_invalid_lookup_values(): void
    {
        $admin = $this->staff();
        \DB::table('alumni')->insert([
            ...$this->validPayload(),
            'email' => 'existing@example.test',
            'pwd' => null,
            'role_id' => 1,
            'donation_total' => 0,
        ]);

        $this->actingAs($admin, 'admin')
            ->postJson('/api/v1/admin/alumni', [
                ...$this->validPayload(),
                'email' => ' EXISTING@EXAMPLE.TEST ',
                'department' => 'Unknown',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['student_id', 'email', 'department']);
    }

    public function test_alumni_session_cannot_manage_records(): void
    {
        $this->getJson('/api/v1/admin/alumni')->assertUnauthorized();
    }

    public function test_downgraded_admin_is_denied_on_existing_session(): void
    {
        $admin = $this->staff(role: 1);

        $this->actingAs($admin, 'admin')
            ->getJson('/api/v1/admin/alumni')
            ->assertForbidden();
    }

    private function staff(int $role = 3): Admin
    {
        return Admin::query()->create([
            'email' => "staff-{$role}@example.test",
            'pwd' => 'hash',
            'first_name' => 'Staff',
            'last_name' => 'User',
            'role_id' => $role,
        ]);
    }

    /**
     * @return array<string, int|string>
     */
    private function validPayload(): array
    {
        return [
            'student_id' => 100123,
            'first_name' => 'Riley',
            'last_name' => 'Jones',
            'email' => 'riley@example.test',
            'street' => '10 College Way',
            'city' => 'Austin',
            'state' => 'TX',
            'zip_code' => '78701',
            'telephone' => '555-0100',
            'degree' => 'Bachelor of Science',
            'department' => 'Engineering',
            'graduation_year' => 2020,
        ];
    }
}
