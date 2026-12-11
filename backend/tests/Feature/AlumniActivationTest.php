<?php

namespace Tests\Feature;

use App\Mail\AlumniActivation;
use App\Models\Legacy\AlumniActivationToken;
use App\Models\Legacy\Alumnus;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AlumniActivationTest extends TestCase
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
        Schema::create('alumni_activation_tokens', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->index();
            $table->string('token_hash', 64)->unique();
            $table->timestamp('expires_at');
            $table->timestamp('used_at')->nullable();
            $table->timestamps();
        });
        Mail::fake();
    }

    public function test_activation_email_uses_an_expiring_hashed_token(): void
    {
        $alumnus = $this->inactiveAlumnus();

        $this->postJson('/api/v1/auth/activation/request', [
            'student_id' => $alumnus->student_id,
            'email' => strtoupper($alumnus->email),
        ])
            ->assertAccepted()
            ->assertJsonPath(
                'message',
                'If those details match an inactive alumni account, an activation email has been sent.',
            );

        Mail::assertSent(AlumniActivation::class, function (AlumniActivation $mail) {
            $token = basename(parse_url($mail->url, PHP_URL_QUERY));
            $this->assertStringContainsString('/activate/confirm?token=', $mail->url);

            return strlen($token) >= 1;
        });
        $record = AlumniActivationToken::query()->firstOrFail();
        $this->assertSame(64, strlen($record->token_hash));
        $this->assertTrue($record->expires_at->between(now()->addMinutes(59), now()->addHour()));
    }

    public function test_activation_request_does_not_disclose_invalid_or_active_accounts(): void
    {
        $active = $this->inactiveAlumnus();
        $active->forceFill(['pwd' => Hash::make('already-secure-password1')])->save();

        $message = 'If those details match an inactive alumni account, an activation email has been sent.';
        $this->postJson('/api/v1/auth/activation/request', [
            'student_id' => $active->student_id,
            'email' => $active->email,
        ])
            ->assertAccepted()
            ->assertJsonPath('message', $message);
        $this->postJson('/api/v1/auth/activation/request', [
            'student_id' => 999999,
            'email' => 'unknown@example.test',
        ])
            ->assertAccepted()
            ->assertJsonPath('message', $message);

        Mail::assertNothingSent();
    }

    public function test_activation_token_sets_password_once(): void
    {
        $alumnus = $this->inactiveAlumnus();
        $rawToken = str_repeat('a', 64);
        AlumniActivationToken::query()->create([
            'student_id' => $alumnus->student_id,
            'token_hash' => hash('sha256', $rawToken),
            'expires_at' => now()->addMinutes(30),
        ]);

        $this->postJson('/api/v1/auth/activation/confirm', [
            'token' => $rawToken,
            'password' => 'secure-activation-password1',
            'password_confirmation' => 'secure-activation-password1',
        ])->assertOk();

        $this->assertTrue(Hash::check(
            'secure-activation-password1',
            $alumnus->fresh()->pwd,
        ));
        $this->postJson('/api/v1/auth/activation/confirm', [
            'token' => $rawToken,
            'password' => 'another-secure-password2',
            'password_confirmation' => 'another-secure-password2',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('token');
    }

    public function test_expired_activation_token_is_rejected(): void
    {
        $alumnus = $this->inactiveAlumnus();
        $rawToken = str_repeat('b', 64);
        AlumniActivationToken::query()->create([
            'student_id' => $alumnus->student_id,
            'token_hash' => hash('sha256', $rawToken),
            'expires_at' => now()->subMinute(),
        ]);

        $this->postJson('/api/v1/auth/activation/confirm', [
            'token' => $rawToken,
            'password' => 'secure-activation-password1',
            'password_confirmation' => 'secure-activation-password1',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('token');

        $this->assertNull($alumnus->fresh()->pwd);
    }

    private function inactiveAlumnus(): Alumnus
    {
        return Alumnus::query()->create([
            'student_id' => 100301,
            'pwd' => null,
            'first_name' => 'Riley',
            'last_name' => 'Jones',
            'email' => 'riley@example.test',
            'role_id' => 1,
        ]);
    }
}
