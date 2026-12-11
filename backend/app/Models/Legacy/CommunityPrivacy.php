<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class CommunityPrivacy extends Model
{
    protected $table = 'community_privacy';

    protected $primaryKey = 'student_id';

    public $incrementing = false;

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'discoverable' => 'boolean',
            'show_email' => 'boolean',
            'show_location' => 'boolean',
            'show_social_links' => 'boolean',
            'allow_connection_requests' => 'boolean',
        ];
    }
}
