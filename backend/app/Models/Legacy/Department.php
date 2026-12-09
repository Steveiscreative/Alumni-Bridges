<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    public $timestamps = false;

    protected $table = 'valid_departments';

    protected $guarded = [];
}
