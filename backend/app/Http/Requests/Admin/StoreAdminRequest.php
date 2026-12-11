<?php

namespace App\Http\Requests\Admin;

use App\Models\Legacy\Admin;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAdminRequest extends FormRequest
{
    public function authorize(): bool
    {
        return ($this->user('admin')?->role_id ?? 0) >= 3;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $admin = $this->route('admin');

        return [
            'email' => [
                'required',
                'email:rfc',
                'max:255',
                function (string $attribute, mixed $value, Closure $fail) use ($admin): void {
                    $exists = Admin::query()
                        ->whereRaw('LOWER(email) = ?', [strtolower((string) $value)])
                        ->when($admin, fn ($query) => $query->whereKeyNot($admin))
                        ->exists();

                    if ($exists) {
                        $fail('The email address is already assigned to a staff account.');
                    }
                },
            ],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'role_id' => ['required', 'integer', Rule::in([2, 3])],
            'password' => [
                $admin ? 'nullable' : 'required',
                'string',
                'min:12',
                'max:255',
            ],
        ];
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'email' => strtolower(trim((string) $this->input('email'))),
        ]);
    }
}
