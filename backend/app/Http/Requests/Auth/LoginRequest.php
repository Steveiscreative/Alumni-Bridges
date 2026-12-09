<?php

namespace App\Http\Requests\Auth;

use Closure;
use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'identifier' => [
                'required',
                'string',
                'max:255',
                function (string $attribute, mixed $value, Closure $fail): void {
                    $identifier = trim((string) $value);

                    $validStudentId = ctype_digit($identifier) && strlen($identifier) <= 20;
                    $validEmail = filter_var($identifier, FILTER_VALIDATE_EMAIL) !== false;

                    if (! $validStudentId && ! $validEmail) {
                        $fail('Enter a valid student ID or email address.');
                    }
                },
            ],
            'password' => ['required', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'identifier' => trim((string) $this->input('identifier')),
        ]);
    }
}
