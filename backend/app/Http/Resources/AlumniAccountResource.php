<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AlumniAccountResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'student_id' => $this->student_id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'street' => $this->street,
            'city' => $this->city,
            'state' => $this->state,
            'zip_code' => $this->zip_code,
            'email' => $this->email,
            'telephone' => $this->telephone,
            'degree' => $this->degree,
            'department' => $this->department,
            'graduation_year' => $this->graduation_year,
            'social_media' => [
                'twitter' => $this->socialMedia?->twitter,
                'facebook' => $this->socialMedia?->facebook,
                'linkedin' => $this->socialMedia?->linkedin,
            ],
        ];
    }
}
