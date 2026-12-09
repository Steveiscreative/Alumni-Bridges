<?php

namespace Tests\Feature;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AdminAuthenticationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Origin', 'http://localhost:3000');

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
            $table->unsignedBigInteger('student_id');
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->nullable();
            $table->string('department')->nullable();
            $table->unsignedSmallInteger('graduation_year')->nullable();
        });
        Schema::create('donations', function (Blueprint $table): void {
            $table->id();
        });

        DB::table('admin')->insert([
            [
                'email' => 'admin@example.test',
                'pwd' => md5('legacy-admin-secret'),
                'first_name' => 'Alex',
                'last_name' => 'Morgan',
                'role_id' => 3,
            ],
            [
                'email' => 'alumni-role@example.test',
                'pwd' => md5('legacy-admin-secret'),
                'first_name' => 'Role',
                'last_name' => 'Denied',
                'role_id' => 1,
            ],
        ]);
        DB::table('alumni')->insert([
            'student_id' => 100001,
            'first_name' => 'Maya',
            'last_name' => 'Chen',
            'email' => 'maya.chen@example.test',
            'department' => 'Engineering',
            'graduation_year' => 2019,
        ]);
    }

    public function test_admin_login_upgrades_a_legacy_password(): void
    {
        $this->postJson('/api/v1/admin/auth/login', [
            'email' => ' ADMIN@EXAMPLE.TEST ',
            'password' => 'legacy-admin-secret',
        ])
            ->assertOk()
            ->assertJsonPath('data.email', 'admin@example.test')
            ->assertJsonMissing(['pwd']);

        $password = DB::table('admin')->where('email', 'admin@example.test')->value('pwd');

        $this->assertTrue(Hash::check('legacy-admin-secret', $password));
        $this->assertFalse((bool) preg_match('/^[a-f0-9]{32}$/i', $password));
    }

    public function test_admin_session_can_read_the_read_only_dashboard(): void
    {
        $this->adminLogin();

        $this->getJson('/api/v1/admin/auth/session')
            ->assertOk()
            ->assertJsonPath('data.role_id', 3);

        $this->getJson('/api/v1/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.alumni_count', 1)
            ->assertJsonPath('data.admin_count', 2)
            ->assertJsonPath('data.donation_count', 0)
            ->assertJsonPath('data.recent_alumni.0.student_id', 100001)
            ->assertJsonMissing(['pwd']);
    }

    public function test_admin_routes_reject_an_alumni_session(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
    }

    public function test_low_privilege_admin_roles_are_rejected(): void
    {
        $this->postJson('/api/v1/admin/auth/login', [
            'email' => 'alumni-role@example.test',
            'password' => 'legacy-admin-secret',
        ])->assertUnauthorized();

        $this->getJson('/api/v1/admin/auth/session')->assertUnauthorized();
    }

    public function test_admin_logout_invalidates_the_session(): void
    {
        $this->adminLogin();

        $this->deleteJson('/api/v1/admin/auth/session')->assertNoContent();
        $this->getJson('/api/v1/admin/dashboard')->assertUnauthorized();
    }

    private function adminLogin(): void
    {
        $this->postJson('/api/v1/admin/auth/login', [
            'email' => 'admin@example.test',
            'password' => 'legacy-admin-secret',
        ])->assertOk();
    }
}
