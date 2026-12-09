<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class Degree extends Model
{
    public $timestamps = false;

    protected $table = 'valid_degrees';

    protected $guarded = [];
}
