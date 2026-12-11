<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommunityPrivacyResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'discoverable' => $this->discoverable,
            'show_email' => $this->show_email,
            'show_location' => $this->show_location,
            'show_social_links' => $this->show_social_links,
            'allow_connection_requests' => $this->allow_connection_requests,
            'headline' => $this->headline,
            'bio' => $this->bio,
        ];
    }
}
