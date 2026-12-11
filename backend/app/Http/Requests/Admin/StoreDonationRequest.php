<?php

namespace App\Http\Requests\Admin;

use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\DB;

class StoreDonationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user('admin')?->role_id > 1;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'student_id' => ['required', 'integer', 'digits_between:1,20', 'exists:alumni,student_id'],
            'donation_amount' => ['required', 'decimal:0,2', 'gt:0', 'max:99999999.99'],
            'payment_type' => [
                'required',
                'string',
                'max:150',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $exists = DB::table('valid_payment_type')
                        ->whereRaw('LOWER(payment_type) = ?', [strtolower((string) $value)])
                        ->exists();

                    if (! $exists) {
                        $fail('Select a valid payment type.');
                    }
                },
            ],
            'date_donated' => ['required', 'date_format:Y-m-d', 'before_or_equal:today'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'payment_type' => trim((string) $this->input('payment_type')),
        ]);
    }
}
