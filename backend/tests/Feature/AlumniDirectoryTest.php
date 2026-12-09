<?php

namespace Tests\Feature;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class AlumniDirectoryTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('valid_departments', function (Blueprint $table): void {
            $table->id();
            $table->string('department');
        });
        Schema::create('valid_degrees', function (Blueprint $table): void {
            $table->id();
            $table->string('degree');
        });
        Schema::create('alumni', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id');
            $table->string('first_name');
            $table->string('last_name');
            $table->string('city')->nullable();
            $table->string('state', 2)->nullable();
            $table->string('degree')->nullable();
            $table->string('department')->nullable();
            $table->unsignedSmallInteger('graduation_year')->nullable();
            $table->string('pwd', 64)->nullable();
        });
        Schema::create('social_media', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('student_id');
            $table->string('twitter')->nullable();
            $table->string('facebook')->nullable();
            $table->string('linkedin')->nullable();
        });

        DB::table('valid_departments')->insert(['department' => 'Engineering']);
        DB::table('valid_degrees')->insert(['degree' => 'Bachelor of Science']);
        DB::table('alumni')->insert([
            [
                'student_id' => 1,
                'first_name' => 'Maya',
                'last_name' => 'Chen',
                'city' => 'Portland',
                'state' => 'OR',
                'degree' => 'Bachelor of Science',
                'department' => 'Engineering',
                'graduation_year' => 2019,
                'pwd' => md5('legacy'),
            ],
            [
                'student_id' => 2,
                'first_name' => 'Jordan',
                'last_name' => 'Brooks',
                'city' => 'Austin',
                'state' => 'TX',
                'degree' => 'Bachelor of Science',
                'department' => 'Business',
                'graduation_year' => 2020,
                'pwd' => null,
            ],
        ]);
        DB::table('social_media')->insert([
            'student_id' => 1,
            'twitter' => 'mayachen',
            'facebook' => 'maya-chen',
            'linkedin' => 'maya-chen',
        ]);
    }

    public function test_it_returns_a_paginated_filtered_directory_without_passwords(): void
    {
        $this->getJson('/api/v1/alumni?department=Engineering&graduation_year=2019&per_page=1')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.first_name', 'Maya')
            ->assertJsonPath('data.0.social_media.linkedin', 'maya-chen')
            ->assertJsonMissing(['pwd']);
    }

    public function test_it_searches_names_and_returns_filter_options(): void
    {
        $this->getJson('/api/v1/alumni?q=Jordan')
            ->assertOk()
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.last_name', 'Brooks')
            ->assertJsonPath('filters.departments.0', 'Engineering')
            ->assertJsonPath('filters.degrees.0', 'Bachelor of Science');
    }

    public function test_it_rejects_invalid_directory_filters(): void
    {
        $this->getJson('/api/v1/alumni?graduation_year=invalid&per_page=100')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['graduation_year', 'per_page']);
    }
}
