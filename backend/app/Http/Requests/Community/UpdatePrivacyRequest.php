<?php

namespace App\Http\Requests\Community;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePrivacyRequest extends FormRequest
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
        return [
            'discoverable' => ['required', 'boolean'],
            'show_email' => ['required', 'boolean'],
            'show_location' => ['required', 'boolean'],
            'show_social_links' => ['required', 'boolean'],
            'allow_connection_requests' => ['required', 'boolean'],
            'headline' => ['nullable', 'string', 'max:160'],
            'bio' => ['nullable', 'string', 'max:1200'],
        ];
    }
}
