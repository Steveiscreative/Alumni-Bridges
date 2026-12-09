<?php

namespace App\Models\Legacy;

use Illuminate\Auth\Authenticatable;
use Illuminate\Contracts\Auth\Authenticatable as AuthenticatableContract;
use Illuminate\Database\Eloquent\Model;

class Admin extends Model implements AuthenticatableContract
{
    use Authenticatable;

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

    public function getAuthPasswordName(): string
    {
        return 'pwd';
    }

    public function getAuthPassword(): ?string
    {
        return $this->pwd;
    }
}
