<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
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

    public function down(): void
    {
        Schema::dropIfExists('alumni_connections');
    }
};
