<?php

namespace Tests\Feature;

use App\Models\Legacy\Admin;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AdminReferenceDataTest extends TestCase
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
            $table->string('degree')->nullable();
            $table->string('department')->nullable();
        });

        $this->admin = Admin::query()->create([
            'email' => 'staff@example.test',
            'pwd' => 'hash',
            'first_name' => 'Staff',
            'last_name' => 'User',
            'role_id' => 3,
        ]);
        DB::table('valid_degrees')->insert([
            ['id' => 1, 'degree' => 'Bachelor of Science'],
            ['id' => 2, 'degree' => 'Master of Science'],
        ]);
        DB::table('valid_departments')->insert([
            ['id' => 1, 'department' => 'Engineering'],
            ['id' => 2, 'department' => 'Business'],
        ]);
        DB::table('alumni')->insert(['degree' => 'Bachelor of Science', 'department' => 'Engineering']);
    }

    public function test_staff_can_list_reference_values_with_usage_counts(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->getJson('/api/v1/admin/reference-data/degrees')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Bachelor of Science')
            ->assertJsonPath('data.0.usage_count', 1);
    }

    public function test_create_rejects_case_insensitive_duplicates(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->postJson('/api/v1/admin/reference-data/degrees', [
                'name' => ' bachelor OF science ',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('name');
    }

    public function test_rename_updates_linked_alumni_records_atomically(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->patchJson('/api/v1/admin/reference-data/departments/1', [
                'name' => 'Engineering & Technology',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Engineering & Technology')
            ->assertJsonPath('data.usage_count', 1);

        $this->assertDatabaseHas('valid_departments', [
            'id' => 1,
            'department' => 'Engineering & Technology',
        ]);
        $this->assertDatabaseHas('alumni', [
            'department' => 'Engineering & Technology',
        ]);
    }

    public function test_used_reference_values_cannot_be_deleted(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->deleteJson('/api/v1/admin/reference-data/degrees/1')
            ->assertStatus(409)
            ->assertJsonValidationErrors('name');

        $this->assertDatabaseHas('valid_degrees', ['id' => 1]);
    }

    public function test_unused_reference_value_can_be_deleted(): void
    {
        $this->actingAs($this->admin, 'admin')
            ->deleteJson('/api/v1/admin/reference-data/degrees/2')
            ->assertNoContent();

        $this->assertDatabaseMissing('valid_degrees', ['id' => 2]);
    }
}
