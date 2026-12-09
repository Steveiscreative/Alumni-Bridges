<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class Donation extends Model
{
    public $timestamps = false;

    protected $table = 'donations';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'donation_amount' => 'decimal:2',
            'date_donated' => 'date',
        ];
    }
}
