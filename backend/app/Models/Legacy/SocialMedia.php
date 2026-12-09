<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class SocialMedia extends Model
{
    public $timestamps = false;

    protected $table = 'social_media';

    protected $guarded = [];

    public function getRouteKeyName(): string
    {
        return 'student_id';
    }
}
