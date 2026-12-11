<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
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

    public function down(): void
    {
        Schema::dropIfExists('community_privacy');
    }
};
