<?php

namespace Tests\Feature;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Origin', 'http://localhost:3000');

        Schema::create('alumni', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->unique();
            $table->string('pwd', 64)->nullable();
            $table->string('email')->nullable();
            $table->string('first_name');
            $table->string('last_name');
            $table->unsignedTinyInteger('role_id')->default(1);
        });

        DB::table('alumni')->insert([
            'student_id' => 100001,
            'pwd' => md5('legacy-secret'),
            'email' => 'maya.chen@example.test',
            'first_name' => 'Maya',
            'last_name' => 'Chen',
            'role_id' => 1,
        ]);
    }

    public function test_a_legacy_password_is_upgraded_after_login(): void
    {
        $this->postJson('/api/v1/auth/login', [
            'identifier' => '100001',
            'password' => 'legacy-secret',
        ])
            ->assertOk()
            ->assertJsonPath('data.student_id', 100001)
            ->assertJsonMissing(['pwd']);

        $password = DB::table('alumni')->where('student_id', 100001)->value('pwd');

        $this->assertTrue(Hash::check('legacy-secret', $password));
        $this->assertFalse((bool) preg_match('/^[a-f0-9]{32}$/i', $password));
    }

    public function test_an_authenticated_session_can_be_read_without_credentials(): void
    {
        $this->postJson('/api/v1/auth/login', [
            'identifier' => '100001',
            'password' => 'legacy-secret',
        ])->assertOk();

        $this->getJson('/api/v1/auth/session')
            ->assertOk()
            ->assertJsonPath('data.first_name', 'Maya')
            ->assertJsonMissing(['pwd', 'email', 'street']);
    }

    public function test_invalid_credentials_do_not_create_a_session(): void
    {
        $this->postJson('/api/v1/auth/login', [
            'identifier' => '100001',
            'password' => 'wrong-password',
        ])->assertUnauthorized();

        $this->getJson('/api/v1/auth/session')->assertUnauthorized();
    }

    public function test_logout_invalidates_the_authenticated_session(): void
    {
        $this->postJson('/api/v1/auth/login', [
            'identifier' => '100001',
            'password' => 'legacy-secret',
        ])->assertOk();

        $this->deleteJson('/api/v1/auth/session')->assertNoContent();
        $this->getJson('/api/v1/auth/session')->assertUnauthorized();
    }

    public function test_login_rejects_malformed_input(): void
    {
        $this->postJson('/api/v1/auth/login', [
            'identifier' => 'not-an-identifier',
            'password' => '',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['identifier', 'password']);
    }

    public function test_login_requires_a_stateful_browser_request(): void
    {
        $this->withoutHeader('Origin')
            ->postJson('/api/v1/auth/login', [
                'identifier' => '100001',
                'password' => 'legacy-secret',
            ])->assertForbidden();
    }

    public function test_login_attempts_are_rate_limited(): void
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/v1/auth/login', [
                'identifier' => '100001',
                'password' => 'wrong-password',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/v1/auth/login', [
            'identifier' => '100001',
            'password' => 'wrong-password',
        ])->assertTooManyRequests();
    }

    public function test_email_sign_in_is_case_insensitive_and_trimmed(): void
    {
        $this->postJson('/api/v1/auth/login', [
            'identifier' => '  MAYA.CHEN@EXAMPLE.TEST ',
            'password' => 'legacy-secret',
        ])
            ->assertOk()
            ->assertJsonPath('data.student_id', 100001);
    }

    public function test_duplicate_email_does_not_disclose_or_select_an_account(): void
    {
        DB::table('alumni')->insert([
            'student_id' => 100002,
            'pwd' => Hash::make('other-secret'),
            'email' => 'maya.chen@example.test',
            'first_name' => 'Other',
            'last_name' => 'Alumnus',
            'role_id' => 1,
        ]);

        $this->postJson('/api/v1/auth/login', [
            'identifier' => 'maya.chen@example.test',
            'password' => 'legacy-secret',
        ])->assertUnauthorized();

        $this->getJson('/api/v1/auth/session')->assertUnauthorized();
    }
}
