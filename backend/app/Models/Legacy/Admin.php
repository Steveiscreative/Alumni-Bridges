<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class Admin extends Model
{
    public $timestamps = false;

    protected $table = 'admin';

    protected $hidden = ['pwd'];

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'role_id' => 'integer',
        ];
    }
}
