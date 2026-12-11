<?php

namespace Tests\Feature;

use App\Models\Legacy\Alumnus;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AlumniCommunityTest extends TestCase
{
    private Alumnus $maya;

    private Alumnus $jordan;

    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('alumni', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id')->unique();
            $table->string('pwd', 64)->nullable();
            $table->string('first_name');
            $table->string('last_name');
            $table->string('email')->nullable();
            $table->string('city')->nullable();
            $table->string('state', 2)->nullable();
            $table->string('degree')->nullable();
            $table->string('department')->nullable();
            $table->unsignedSmallInteger('graduation_year')->nullable();
            $table->unsignedTinyInteger('role_id')->default(1);
        });
        Schema::create('social_media', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id');
            $table->string('twitter')->nullable();
            $table->string('facebook')->nullable();
            $table->string('linkedin')->nullable();
        });
        Schema::create('community_privacy', function (Blueprint $table): void {
            $table->unsignedBigInteger('student_id')->primary();
            $table->boolean('discoverable')->default(true);
            $table->boolean('show_email')->default(false);
            $table->boolean('show_location')->default(true);
            $table->boolean('show_social_links')->default(true);
            $table->boolean('allow_connection_requests')->default(true);
            $table->string('headline')->nullable();
            $table->text('bio')->nullable();
            $table->timestamps();
        });
        Schema::create('alumni_connections', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('requester_student_id');
            $table->unsignedBigInteger('recipient_student_id');
            $table->string('message', 500)->nullable();
            $table->string('status')->default('pending');
            $table->timestamp('responded_at')->nullable();
            $table->timestamps();
            $table->unique(['requester_student_id', 'recipient_student_id']);
        });

        $this->maya = Alumnus::query()->create([
            'student_id' => 100001,
            'first_name' => 'Maya',
            'last_name' => 'Chen',
            'email' => 'maya@example.test',
            'city' => 'Portland',
            'state' => 'OR',
            'degree' => 'Bachelor of Science',
            'department' => 'Engineering',
            'graduation_year' => 2019,
            'role_id' => 1,
        ]);
        $this->jordan = Alumnus::query()->create([
            'student_id' => 100002,
            'first_name' => 'Jordan',
            'last_name' => 'Brooks',
            'email' => 'jordan@example.test',
            'city' => 'Austin',
            'state' => 'TX',
            'degree' => 'Bachelor of Arts',
            'department' => 'Arts',
            'graduation_year' => 2017,
            'role_id' => 1,
        ]);
    }

    public function test_alumnus_can_update_profile_and_privacy(): void
    {
        $this->actingAs($this->maya, 'web')
            ->putJson('/api/v1/community/privacy', [
                'discoverable' => true,
                'show_email' => false,
                'show_location' => false,
                'show_social_links' => true,
                'allow_connection_requests' => true,
                'headline' => 'Engineering alumni and mentor',
                'bio' => 'Happy to connect around engineering careers.',
            ])
            ->assertOk()
            ->assertJsonPath('data.show_location', false)
            ->assertJsonPath('data.headline', 'Engineering alumni and mentor');
    }

    public function test_profile_respects_hidden_contact_fields(): void
    {
        $this->maya->privacy()->create([
            'discoverable' => true,
            'show_email' => false,
            'show_location' => false,
            'show_social_links' => false,
            'allow_connection_requests' => true,
        ]);

        $this->actingAs($this->jordan, 'web')
            ->getJson("/api/v1/community/alumni/{$this->maya->id}")
            ->assertOk()
            ->assertJsonPath('data.email', null)
            ->assertJsonPath('data.city', null)
            ->assertJsonPath('data.social_media', null)
            ->assertJsonPath('data.is_self', false);
    }

    public function test_private_profile_is_hidden_from_other_alumni(): void
    {
        $this->maya->privacy()->create(['discoverable' => false]);

        $this->actingAs($this->jordan, 'web')
            ->getJson("/api/v1/community/alumni/{$this->maya->id}")
            ->assertNotFound();
        $this->actingAs($this->maya, 'web')
            ->getJson("/api/v1/community/alumni/{$this->maya->id}")
            ->assertOk();
    }

    public function test_connection_request_can_be_accepted_and_removed(): void
    {
        $request = $this->actingAs($this->maya, 'web')
            ->postJson('/api/v1/community/connections', [
                'student_id' => $this->jordan->student_id,
                'message' => 'I would like to reconnect about engineering careers.',
            ])
            ->assertCreated()
            ->assertJsonPath('status', 'pending');
        $id = $request->json('id');

        $this->actingAs($this->jordan, 'web')
            ->patchJson("/api/v1/community/connections/{$id}/accept")
            ->assertOk()
            ->assertJsonPath('status', 'accepted');

        $this->actingAs($this->maya, 'web')
            ->getJson('/api/v1/community/connections')
            ->assertOk()
            ->assertJsonCount(1, 'connections')
            ->assertJsonPath('connections.0.person.student_id', 100002)
            ->assertJsonPath(
                'connections.0.message',
                'I would like to reconnect about engineering careers.',
            );

        $this->actingAs($this->maya, 'web')
            ->deleteJson("/api/v1/community/connections/{$id}")
            ->assertNoContent();
        $this->assertDatabaseCount('alumni_connections', 0);
    }

    public function test_request_is_rejected_when_recipient_disabled_connections(): void
    {
        $this->jordan->privacy()->create(['allow_connection_requests' => false]);

        $this->actingAs($this->maya, 'web')
            ->postJson('/api/v1/community/connections', [
                'student_id' => $this->jordan->student_id,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('student_id');
    }

    public function test_only_the_recipient_can_accept_a_connection(): void
    {
        $id = $this->actingAs($this->maya, 'web')
            ->postJson('/api/v1/community/connections', [
                'student_id' => $this->jordan->student_id,
            ])->json('id');

        $this->actingAs($this->maya, 'web')
            ->patchJson("/api/v1/community/connections/{$id}/accept")
            ->assertForbidden();
    }
}
