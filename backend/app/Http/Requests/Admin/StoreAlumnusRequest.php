<?php

namespace App\Http\Requests\Admin;

use App\Models\Legacy\Alumnus;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAlumnusRequest extends FormRequest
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
        $alumnus = $this->route('alumnus');

        return [
            'student_id' => [
                'required',
                'integer',
                'digits_between:1,20',
                Rule::unique('alumni', 'student_id')->ignore($alumnus),
            ],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'email' => [
                'nullable',
                'email:rfc',
                'max:255',
                function (string $attribute, mixed $value, Closure $fail) use ($alumnus): void {
                    $duplicate = Alumnus::query()
                        ->whereRaw('LOWER(email) = ?', [strtolower((string) $value)])
                        ->when($alumnus, fn ($query) => $query->whereKeyNot($alumnus))
                        ->exists();

                    if ($duplicate) {
                        $fail('The email address is already assigned to another alumni record.');
                    }
                },
            ],
            'street' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'state' => ['nullable', 'string', 'size:2'],
            'zip_code' => ['nullable', 'string', 'max:15'],
            'telephone' => ['nullable', 'string', 'max:22'],
            'degree' => ['nullable', 'string', 'max:255', 'exists:valid_degrees,degree'],
            'department' => ['nullable', 'string', 'max:255', 'exists:valid_departments,department'],
            'graduation_year' => ['nullable', 'integer', 'between:1900,2200'],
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
