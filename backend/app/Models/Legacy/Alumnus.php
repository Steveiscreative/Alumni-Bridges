<?php

namespace App\Models\Legacy;

use Illuminate\Auth\Authenticatable;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Alumnus extends Model implements AuthenticatableContract
{
    use Authenticatable;

    public $timestamps = false;

    protected $table = 'alumni';

    protected $hidden = ['pwd'];

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'graduation_year' => 'integer',
            'role_id' => 'integer',
            'donation_total' => 'decimal:2',
        ];
    }

    public function getAuthPasswordName(): string
    {
        return 'pwd';
    }

    public function getAuthPassword(): ?string
    {
        return $this->pwd;
    }

    public function socialMedia(): HasOne
    {
        return $this->hasOne(SocialMedia::class, 'student_id', 'student_id');
    }

    public function privacy(): HasOne
    {
        return $this->hasOne(CommunityPrivacy::class, 'student_id', 'student_id');
    }

    public function donations(): BelongsToMany
    {
        return $this->belongsToMany(
            Donation::class,
            'alumni_donations',
            'student_id',
            'donation_id',
            'student_id',
            'id',
        );
    }
}
