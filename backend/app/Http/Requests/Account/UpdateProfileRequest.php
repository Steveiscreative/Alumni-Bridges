<?php

namespace App\Http\Requests\Account;

use App\Models\Legacy\Alumnus;
use Closure;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user('web') !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $viewer = $this->user('web');

        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => [
                'nullable',
                'email:rfc',
                'max:255',
                function (string $attribute, mixed $value, Closure $fail) use ($viewer): void {
                    $exists = Alumnus::query()
                        ->whereRaw('LOWER(email) = ?', [strtolower((string) $value)])
                        ->whereKeyNot($viewer)
                        ->exists();

                    if ($exists) {
                        $fail('The email address is already assigned to another alumni record.');
                    }
                },
            ],
            'street' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'state' => ['nullable', 'string', 'size:2'],
            'zip_code' => ['nullable', 'string', 'max:15'],
            'telephone' => ['nullable', 'string', 'max:22'],
            'twitter' => ['nullable', 'string', 'max:255'],
            'facebook' => ['nullable', 'string', 'max:255'],
            'linkedin' => ['nullable', 'string', 'max:255'],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => filled($this->input('email'))
                ? strtolower(trim((string) $this->input('email')))
                : null,
            'state' => filled($this->input('state'))
                ? strtoupper(trim((string) $this->input('state')))
                : null,
        ]);
    }
}
