<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AlumnusResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $privacy = $this->relationLoaded('privacy') ? $this->privacy : null;
        $showLocation = $privacy === null || $privacy->show_location;
        $showSocial = $privacy === null || $privacy->show_social_links;

        return [
            'id' => $this->id,
            'student_id' => $this->student_id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'city' => $showLocation ? $this->city : null,
            'state' => $showLocation ? $this->state : null,
            'degree' => $this->degree,
            'department' => $this->department,
            'graduation_year' => $this->graduation_year,
            'social_media' => $showSocial ? [
                'twitter' => $this->socialMedia?->twitter,
                'facebook' => $this->socialMedia?->facebook,
                'linkedin' => $this->socialMedia?->linkedin,
            ] : null,
        ];
    }
}
