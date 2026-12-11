<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class SetupLegacyDemo extends Command
{
    protected $signature = 'legacy:setup-demo';

    protected $description = 'Create missing legacy directory tables and add representative demo records';

    public function handle(): int
    {
        if (app()->environment('production')) {
            $this->error('Demo schema setup is disabled in production.');

            return self::FAILURE;
        }

        $this->createTables();
        $this->seedReferenceData();
        $this->seedAlumni();
        $this->seedAdmin();

        $this->info('Legacy demo directory is ready. Existing records were preserved.');

        return self::SUCCESS;
    }

    private function createTables(): void
    {
        if (! Schema::hasTable('valid_departments')) {
            Schema::create('valid_departments', function (Blueprint $table): void {
                $table->increments('id');
                $table->string('department')->unique();
            });
        }

        if (! Schema::hasTable('admin')) {
            Schema::create('admin', function (Blueprint $table): void {
                $table->increments('id');
                $table->string('email')->unique();
                $table->string('first_name');
                $table->string('last_name');
                $table->string('pwd', 64);
                $table->unsignedTinyInteger('role_id');
            });
        }

        if (! Schema::hasTable('valid_degrees')) {
            Schema::create('valid_degrees', function (Blueprint $table): void {
                $table->increments('id');
                $table->string('degree')->unique();
            });
        }

        if (! Schema::hasTable('valid_payment_type')) {
            Schema::create('valid_payment_type', function (Blueprint $table): void {
                $table->increments('id');
                $table->string('payment_type', 150)->unique();
            });
        }

        if (! Schema::hasTable('donations')) {
            Schema::create('donations', function (Blueprint $table): void {
                $table->increments('id');
                $table->string('payment_type', 150);
                $table->decimal('donation_amount', 10, 2);
                $table->date('date_donated');
                $table->index('date_donated');
            });
        }

        if (! Schema::hasTable('alumni_donations')) {
            Schema::create('alumni_donations', function (Blueprint $table): void {
                $table->increments('id');
                $table->unsignedBigInteger('student_id');
                $table->unsignedInteger('donation_id');
                $table->index(['student_id', 'donation_id']);
            });
        }

        if (! Schema::hasTable('community_privacy')) {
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
        }

        if (! Schema::hasTable('alumni_connections')) {
            Schema::create('alumni_connections', function (Blueprint $table): void {
                $table->id();
                $table->unsignedBigInteger('requester_student_id');
                $table->unsignedBigInteger('recipient_student_id');
                $table->string('message', 500)->nullable();
                $table->string('status', 20)->default('pending');
                $table->timestamp('responded_at')->nullable();
                $table->timestamps();
                $table->unique(
                    ['requester_student_id', 'recipient_student_id'],
                    'connections_pair_unique',
                );
                $table->index(['recipient_student_id', 'status']);
                $table->index(['requester_student_id', 'status']);
            });
        }

        if (! Schema::hasTable('alumni_activation_tokens')) {
            Schema::create('alumni_activation_tokens', function (Blueprint $table): void {
                $table->id();
                $table->unsignedBigInteger('student_id')->index();
                $table->string('token_hash', 64)->unique();
                $table->timestamp('expires_at');
                $table->timestamp('used_at')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('alumni_password_reset_tokens')) {
            Schema::create('alumni_password_reset_tokens', function (Blueprint $table): void {
                $table->id();
                $table->unsignedBigInteger('student_id')->index();
                $table->string('token_hash', 64)->unique();
                $table->timestamp('expires_at');
                $table->timestamp('used_at')->nullable();
                $table->timestamps();
            });
        }

        if (! Schema::hasTable('alumni')) {
            Schema::create('alumni', function (Blueprint $table): void {
                $table->increments('id');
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
                $table->index(['department', 'degree', 'graduation_year']);
                $table->index(['last_name', 'first_name']);
            });
        }

        if (! Schema::hasTable('social_media')) {
            Schema::create('social_media', function (Blueprint $table): void {
                $table->increments('id');
                $table->unsignedBigInteger('student_id')->unique();
                $table->string('twitter')->nullable();
                $table->string('facebook')->nullable();
                $table->string('linkedin')->nullable();
            });
        }

        if (! Schema::hasTable('sessions')) {
            Schema::create('sessions', function (Blueprint $table): void {
                $table->string('id')->primary();
                $table->foreignId('user_id')->nullable()->index();
                $table->string('ip_address', 45)->nullable();
                $table->text('user_agent')->nullable();
                $table->longText('payload');
                $table->integer('last_activity')->index();
            });
        }

        if (! Schema::hasTable('cache')) {
            Schema::create('cache', function (Blueprint $table): void {
                $table->string('key')->primary();
                $table->mediumText('value');
                $table->bigInteger('expiration')->index();
            });
        }

        if (! Schema::hasTable('cache_locks')) {
            Schema::create('cache_locks', function (Blueprint $table): void {
                $table->string('key')->primary();
                $table->string('owner');
                $table->bigInteger('expiration')->index();
            });
        }
    }

    private function seedReferenceData(): void
    {
        foreach (['Arts & Humanities', 'Business', 'Engineering', 'Sciences'] as $department) {
            DB::table('valid_departments')->insertOrIgnore(['department' => $department]);
        }

        foreach (['Bachelor of Arts', 'Bachelor of Science', 'Master of Business Administration'] as $degree) {
            DB::table('valid_degrees')->insertOrIgnore(['degree' => $degree]);
        }

        foreach (['Card', 'Check', 'Cash', 'Wire transfer'] as $paymentType) {
            DB::table('valid_payment_type')->insertOrIgnore(['payment_type' => $paymentType]);
        }
    }

    private function seedAdmin(): void
    {
        DB::table('admin')->insertOrIgnore([
            'email' => 'admin@example.test',
            'first_name' => 'Alex',
            'last_name' => 'Morgan',
            'pwd' => md5('AdminBridge123!'),
            'role_id' => 3,
        ]);
    }

    private function seedAlumni(): void
    {
        $records = [
            [100001, 'Maya', 'Chen', 'Portland', 'OR', 'Bachelor of Science', 'Engineering', 2019, 'maya-chen', 'mayachen', 'maya-chen'],
            [100002, 'Jordan', 'Brooks', 'Austin', 'TX', 'Bachelor of Arts', 'Arts & Humanities', 2017, 'jordanbrooks', 'jordan-brooks', 'jordan-brooks'],
            [100003, 'Priya', 'Patel', 'Chicago', 'IL', 'Master of Business Administration', 'Business', 2021, 'priyapatel', 'priya-patel', 'priya-patel'],
            [100004, 'Theo', 'Williams', 'Atlanta', 'GA', 'Bachelor of Science', 'Sciences', 2020, 'theowilliams', 'theo-williams', 'theo-williams'],
            [100005, 'Sofia', 'Martinez', 'Phoenix', 'AZ', 'Bachelor of Arts', 'Arts & Humanities', 2018, 'sofiamartinez', 'sofia-martinez', 'sofia-martinez'],
            [100006, 'Elliot', 'Reed', 'Boston', 'MA', 'Bachelor of Science', 'Engineering', 2022, 'elliotreed', 'elliot-reed', 'elliot-reed'],
            [100007, 'Amina', 'Johnson', 'Seattle', 'WA', 'Master of Business Administration', 'Business', 2016, 'aminajohnson', 'amina-johnson', 'amina-johnson'],
            [100008, 'Noah', 'Kim', 'Denver', 'CO', 'Bachelor of Science', 'Sciences', 2023, 'noahkim', 'noah-kim', 'noah-kim'],
            [100009, 'Claire', 'Osei', 'New York', 'NY', 'Bachelor of Arts', 'Arts & Humanities', 2019, 'claireosei', 'claire-osei', 'claire-osei'],
            [100010, 'Mateo', 'Rivera', 'Miami', 'FL', 'Bachelor of Science', 'Engineering', 2021, 'mateorivera', 'mateo-rivera', 'mateo-rivera'],
            [100011, 'Nora', 'Singh', 'San Diego', 'CA', 'Master of Business Administration', 'Business', 2024, 'norasingh', 'nora-singh', 'nora-singh'],
            [100012, 'Lucas', 'Morgan', 'Nashville', 'TN', 'Bachelor of Science', 'Sciences', 2015, 'lucasmorgan', 'lucas-morgan', 'lucas-morgan'],
        ];

        foreach ($records as [$studentId, $firstName, $lastName, $city, $state, $degree, $department, $year, $twitter, $facebook, $linkedIn]) {
            DB::table('alumni')->insertOrIgnore([
                'student_id' => $studentId,
                'first_name' => $firstName,
                'last_name' => $lastName,
                'city' => $city,
                'state' => $state,
                'email' => strtolower("{$firstName}.{$lastName}@example.test"),
                'degree' => $degree,
                'department' => $department,
                'graduation_year' => $year,
                'role_id' => 1,
                'donation_total' => 0,
            ]);

            DB::table('alumni')
                ->where('student_id', $studentId)
                ->whereNull('pwd')
                ->update(['pwd' => md5('AlumniBridge123!')]);

            DB::table('social_media')->insertOrIgnore([
                'student_id' => $studentId,
                'twitter' => $twitter,
                'facebook' => $facebook,
                'linkedin' => $linkedIn,
            ]);
        }
    }
}
