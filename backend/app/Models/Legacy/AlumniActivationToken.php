<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class AlumniActivationToken extends Model
{
    protected $table = 'alumni_activation_tokens';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'used_at' => 'datetime',
        ];
    }
}
