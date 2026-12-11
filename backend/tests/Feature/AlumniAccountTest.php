<?php

namespace Tests\Feature;

use App\Models\Legacy\Alumnus;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AlumniAccountTest extends TestCase
{
    private Alumnus $alumnus;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withHeader('Origin', 'http://localhost:3000');

        Schema::create('alumni', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->unique();
            $table->string('pwd', 64);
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
        });
        Schema::create('social_media', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->unique();
            $table->string('twitter')->nullable();
            $table->string('facebook')->nullable();
            $table->string('linkedin')->nullable();
        });

        $this->alumnus = Alumnus::query()->create([
            'student_id' => 100001,
            'pwd' => Hash::make('current-secure-password1'),
            'first_name' => 'Maya',
            'last_name' => 'Chen',
            'email' => 'maya@example.test',
            'degree' => 'Bachelor of Science',
            'department' => 'Engineering',
            'graduation_year' => 2019,
            'role_id' => 1,
        ]);
    }

    public function test_alumnus_can_update_self_service_profile_fields(): void
    {
        $this->actingAs($this->alumnus, 'web')
            ->patchJson('/api/v1/account', [
                'first_name' => 'Maya',
                'last_name' => 'Chen-Rivera',
                'email' => ' MAYA.RIVERA@EXAMPLE.TEST ',
                'street' => '10 College Way',
                'city' => 'Seattle',
                'state' => 'wa',
                'zip_code' => '98101',
                'telephone' => '555-0100',
                'twitter' => 'mayachen',
                'facebook' => 'maya.chen',
                'linkedin' => 'maya-chen-rivera',
            ])
            ->assertOk()
            ->assertJsonPath('data.last_name', 'Chen-Rivera')
            ->assertJsonPath('data.email', 'maya.rivera@example.test')
            ->assertJsonPath('data.state', 'WA')
            ->assertJsonPath('data.social_media.linkedin', 'maya-chen-rivera')
            ->assertJsonMissing(['pwd']);

        $this->assertDatabaseHas('alumni', [
            'student_id' => 100001,
            'degree' => 'Bachelor of Science',
            'role_id' => 1,
        ]);
    }

    public function test_profile_rejects_duplicate_email_case_insensitively(): void
    {
        Alumnus::query()->create([
            'student_id' => 100002,
            'pwd' => Hash::make('existing-secure-password1'),
            'first_name' => 'Jordan',
            'last_name' => 'Brooks',
            'email' => 'jordan@example.test',
            'role_id' => 1,
        ]);

        $this->actingAs($this->alumnus, 'web')
            ->patchJson('/api/v1/account', [
                'first_name' => 'Maya',
                'last_name' => 'Chen',
                'email' => 'JORDAN@EXAMPLE.TEST',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_password_rotation_requires_current_password_and_strong_replacement(): void
    {
        $this->actingAs($this->alumnus, 'web')
            ->putJson('/api/v1/account/password', [
                'current_password' => 'wrong-password',
                'password' => 'short',
                'password_confirmation' => 'short',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['current_password', 'password']);
    }

    public function test_password_rotation_rehashes_and_ends_the_session(): void
    {
        $this->actingAs($this->alumnus, 'web')
            ->putJson('/api/v1/account/password', [
                'current_password' => 'current-secure-password1',
                'password' => 'replacement-secure-password2',
                'password_confirmation' => 'replacement-secure-password2',
            ])
            ->assertOk()
            ->assertJsonPath('message', 'Password updated. Sign in again with your new password.');

        $this->assertTrue(Hash::check(
            'replacement-secure-password2',
            $this->alumnus->fresh()->pwd,
        ));
        $this->getJson('/api/v1/account')->assertUnauthorized();
    }
}
