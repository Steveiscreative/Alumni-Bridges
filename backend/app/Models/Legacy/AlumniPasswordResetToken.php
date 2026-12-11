<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class AlumniPasswordResetToken extends Model
{
    protected $table = 'alumni_password_reset_tokens';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'used_at' => 'datetime',
        ];
    }
}
