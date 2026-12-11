<?php

namespace Tests\Feature;

use App\Models\Legacy\Admin;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AdminAlumniImportTest extends TestCase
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
        DB::table('valid_degrees')->insert(['degree' => 'Bachelor of Science']);
        DB::table('valid_departments')->insert(['department' => 'Engineering']);

        $this->admin = Admin::query()->create([
            'email' => 'staff@example.test',
            'pwd' => 'hash',
            'first_name' => 'Staff',
            'last_name' => 'User',
            'role_id' => 2,
        ]);
    }

    public function test_preview_reports_valid_and_invalid_rows_without_writing(): void
    {
        $csv = implode("\n", [
            'student_id,first_name,last_name,email,degree,department,graduation_year',
            '100201,Riley,Jones,riley@example.test,Bachelor of Science,Engineering,2020',
            '100201,Duplicate,Jones,duplicate@example.test,Unknown,Engineering,2020',
        ]);

        $this->actingAs($this->admin, 'admin')
            ->postJson('/api/v1/admin/alumni-import/preview', [
                'file' => UploadedFile::fake()->createWithContent('alumni.csv', $csv),
            ])
            ->assertOk()
            ->assertJsonPath('valid_rows', 1)
            ->assertJsonPath('invalid_rows', 1)
            ->assertJsonPath('rows.0.data.student_id', '100201')
            ->assertJsonStructure(['rows' => [
                ['row', 'data', 'errors'],
                ['row', 'data', 'errors' => ['degree', 'student_id']],
            ]]);

        $this->assertDatabaseCount('alumni', 0);
    }

    public function test_import_creates_the_entire_valid_batch(): void
    {
        $rows = [
            $this->row(100201, 'Riley', 'riley@example.test'),
            $this->row(100202, 'Avery', 'avery@example.test'),
        ];

        $this->actingAs($this->admin, 'admin')
            ->postJson('/api/v1/admin/alumni-import', ['rows' => $rows])
            ->assertCreated()
            ->assertJsonPath('created', 2);

        $this->assertDatabaseCount('alumni', 2);
        $this->assertDatabaseHas('alumni', [
            'student_id' => 100201,
            'pwd' => null,
            'role_id' => 1,
            'donation_total' => 0,
        ]);
    }

    public function test_invalid_batch_is_rejected_atomically(): void
    {
        $rows = [
            $this->row(100201, 'Riley', 'riley@example.test'),
            $this->row(100201, 'Duplicate', 'duplicate@example.test'),
        ];

        $this->actingAs($this->admin, 'admin')
            ->postJson('/api/v1/admin/alumni-import', ['rows' => $rows])
            ->assertUnprocessable();

        $this->assertDatabaseCount('alumni', 0);
    }

    public function test_preview_accepts_the_legacy_address_header(): void
    {
        $csv = implode("\n", [
            'student_id,first_name,last_name,address,degree,department',
            '100201,Riley,Jones,10 College Way,Bachelor of Science,Engineering',
        ]);

        $this->actingAs($this->admin, 'admin')
            ->postJson('/api/v1/admin/alumni-import/preview', [
                'file' => UploadedFile::fake()->createWithContent('legacy.csv', $csv),
            ])
            ->assertOk()
            ->assertJsonPath('valid_rows', 1)
            ->assertJsonPath('rows.0.data.street', '10 College Way');
    }

    public function test_preview_rejects_unknown_headers(): void
    {
        $csv = "student_id,first_name,last_name,unknown\n100201,Riley,Jones,value";

        $this->actingAs($this->admin, 'admin')
            ->postJson('/api/v1/admin/alumni-import/preview', [
                'file' => UploadedFile::fake()->createWithContent('invalid.csv', $csv),
            ])
            ->assertUnprocessable()
            ->assertJsonPath('message', fn ($message) => str_contains($message, 'Unknown: unknown'));
    }

    /**
     * @return array<string, int|string>
     */
    private function row(int $studentId, string $firstName, string $email): array
    {
        return [
            'student_id' => $studentId,
            'first_name' => $firstName,
            'last_name' => 'Jones',
            'email' => $email,
            'degree' => 'Bachelor of Science',
            'department' => 'Engineering',
            'graduation_year' => 2020,
        ];
    }
}
