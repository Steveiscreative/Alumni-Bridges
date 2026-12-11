<?php

namespace Tests\Feature;

use App\Models\Legacy\Admin;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AdminAccountManagementTest extends TestCase
{
    private Admin $administrator;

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

        $this->administrator = $this->account(3);
    }

    public function test_administrator_can_create_a_staff_account(): void
    {
        $this->actingAs($this->administrator, 'admin')
            ->postJson('/api/v1/admin/staff', [
                'email' => 'New.Staff@Example.Test',
                'first_name' => 'New',
                'last_name' => 'Staff',
                'role_id' => 2,
                'password' => 'correct-horse-battery-staple',
            ])
            ->assertCreated()
            ->assertJsonPath('data.email', 'new.staff@example.test')
            ->assertJsonPath('data.role_name', 'Staff')
            ->assertJsonMissing(['pwd']);

        $this->assertTrue(Hash::check(
            'correct-horse-battery-staple',
            Admin::query()->where('email', 'new.staff@example.test')->value('pwd'),
        ));
    }

    public function test_regular_staff_cannot_manage_accounts(): void
    {
        $staff = $this->account(2);

        $this->actingAs($staff, 'admin')
            ->getJson('/api/v1/admin/staff')
            ->assertForbidden();
    }

    public function test_administrator_cannot_remove_their_own_access(): void
    {
        $this->actingAs($this->administrator, 'admin')
            ->patchJson("/api/v1/admin/staff/{$this->administrator->id}", [
                'email' => $this->administrator->email,
                'first_name' => $this->administrator->first_name,
                'last_name' => $this->administrator->last_name,
                'role_id' => 2,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('role_id');
    }

    public function test_last_administrator_cannot_be_deleted(): void
    {
        $otherAdministrator = $this->administrator;

        $staff = $this->account(2);
        $staff->forceFill(['role_id' => 3])->save();
        $staff->delete();

        $this->actingAs($otherAdministrator, 'admin')
            ->deleteJson("/api/v1/admin/staff/{$otherAdministrator->id}")
            ->assertStatus(409)
            ->assertJsonValidationErrors('account');
    }

    public function test_password_is_preserved_when_editing_without_a_new_password(): void
    {
        $staff = $this->account(2);
        $originalHash = $staff->pwd;

        $this->actingAs($this->administrator, 'admin')
            ->patchJson("/api/v1/admin/staff/{$staff->id}", [
                'email' => $staff->email,
                'first_name' => 'Updated',
                'last_name' => $staff->last_name,
                'role_id' => 2,
            ])
            ->assertOk()
            ->assertJsonPath('data.first_name', 'Updated');

        $this->assertSame($originalHash, $staff->fresh()->pwd);
    }

    public function test_email_must_be_unique_case_insensitively(): void
    {
        $staff = $this->account(2);

        $this->actingAs($this->administrator, 'admin')
            ->patchJson("/api/v1/admin/staff/{$staff->id}", [
                'email' => strtoupper($this->administrator->email),
                'first_name' => $staff->first_name,
                'last_name' => $staff->last_name,
                'role_id' => 2,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    private function account(int $role): Admin
    {
        return Admin::query()->create([
            'email' => $role.'-'.str()->random(8).'@example.test',
            'pwd' => Hash::make('existing-secure-password'),
            'first_name' => $role >= 3 ? 'Alex' : 'Casey',
            'last_name' => 'Morgan',
            'role_id' => $role,
        ]);
    }
}
