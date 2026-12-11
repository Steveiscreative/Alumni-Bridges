<?php

namespace Tests\Feature;

use App\Mail\AlumniPasswordReset;
use App\Models\Legacy\AlumniPasswordResetToken;
use App\Models\Legacy\Alumnus;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AlumniPasswordResetTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('alumni', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->unique();
            $table->string('pwd', 64)->nullable();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email');
            $table->unsignedTinyInteger('role_id')->default(1);
        });
        Schema::create('alumni_password_reset_tokens', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->index();
            $table->string('token_hash', 64)->unique();
            $table->timestamp('expires_at');
            $table->timestamp('used_at')->nullable();
            $table->timestamps();
        });
        Mail::fake();
    }

    public function test_reset_request_does_not_disclose_account_existence(): void
    {
        $alumnus = $this->alumnus();
        $message = 'If that email belongs to an account, a password reset link has been sent.';

        $this->postJson('/api/v1/auth/password-reset/request', [
            'email' => strtoupper($alumnus->email),
        ])
            ->assertAccepted()
            ->assertJsonPath('message', $message);
        Mail::assertSent(AlumniPasswordReset::class);

        $this->postJson('/api/v1/auth/password-reset/request', [
            'email' => 'unknown@example.test',
        ])
            ->assertAccepted()
            ->assertJsonPath('message', $message);
    }

    public function test_ambiguous_email_does_not_send_a_reset(): void
    {
        $this->alumnus();
        $this->alumnus('100002', 'maya@example.test');

        $this->postJson('/api/v1/auth/password-reset/request', [
            'email' => 'maya@example.test',
        ])->assertAccepted();

        Mail::assertNothingSent();
    }

    public function test_valid_token_resets_password_once(): void
    {
        $alumnus = $this->alumnus();
        $token = str_repeat('r', 64);
        AlumniPasswordResetToken::query()->create([
            'student_id' => $alumnus->student_id,
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->addMinutes(20),
        ]);

        $this->postJson('/api/v1/auth/password-reset/confirm', [
            'token' => $token,
            'password' => 'new-secure-password2',
            'password_confirmation' => 'new-secure-password2',
        ])->assertOk();

        $this->assertTrue(Hash::check(
            'new-secure-password2',
            $alumnus->fresh()->pwd,
        ));
        $this->postJson('/api/v1/auth/password-reset/confirm', [
            'token' => $token,
            'password' => 'another-secure-password3',
            'password_confirmation' => 'another-secure-password3',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('token');
    }

    public function test_expired_token_does_not_change_password(): void
    {
        $alumnus = $this->alumnus();
        $token = str_repeat('x', 64);
        AlumniPasswordResetToken::query()->create([
            'student_id' => $alumnus->student_id,
            'token_hash' => hash('sha256', $token),
            'expires_at' => now()->subMinute(),
        ]);

        $this->postJson('/api/v1/auth/password-reset/confirm', [
            'token' => $token,
            'password' => 'new-secure-password2',
            'password_confirmation' => 'new-secure-password2',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('token');
        $this->assertTrue(Hash::check(
            'current-secure-password1',
            $alumnus->fresh()->pwd,
        ));
    }

    private function alumnus(string $studentId = '100001', string $email = 'maya@example.test'): Alumnus
    {
        return Alumnus::query()->create([
            'student_id' => $studentId,
            'pwd' => Hash::make('current-secure-password1'),
            'first_name' => 'Maya',
            'last_name' => 'Chen',
            'email' => $email,
            'role_id' => 1,
        ]);
    }
}
