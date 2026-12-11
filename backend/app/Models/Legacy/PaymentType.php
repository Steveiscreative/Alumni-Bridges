<?php

namespace App\Models\Legacy;

use Illuminate\Database\Eloquent\Model;

class PaymentType extends Model
{
    public $timestamps = false;

    protected $table = 'valid_payment_type';

    protected $guarded = [];
}
