<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class AlumniConnection extends Model
{
    protected $table = 'alumni_connections';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'responded_at' => 'datetime',
        ];
    }
}
