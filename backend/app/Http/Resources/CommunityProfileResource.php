<?php

namespace App\Http\Resources;

use App\Models\Legacy\CommunityPrivacy;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommunityProfileResource extends JsonResource
{
    public function __construct(
        $resource,
        private readonly CommunityPrivacy $privacy,
        private readonly bool $isSelf,
        private readonly string $connectionStatus,
    ) {
        parent::__construct($resource);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $canShowSocial = $this->isSelf || $this->privacy->show_social_links;

        return [
            'id' => $this->id,
            'student_id' => $this->student_id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'headline' => $this->privacy->headline,
            'bio' => $this->privacy->bio,
            'degree' => $this->degree,
            'department' => $this->department,
            'graduation_year' => $this->graduation_year,
            'email' => $this->isSelf || $this->privacy->show_email
                ? $this->email
                : null,
            'city' => $this->isSelf || $this->privacy->show_location
                ? $this->city
                : null,
            'state' => $this->isSelf || $this->privacy->show_location
                ? $this->state
                : null,
            'social_media' => $canShowSocial ? [
                'twitter' => $this->socialMedia?->twitter,
                'facebook' => $this->socialMedia?->facebook,
                'linkedin' => $this->socialMedia?->linkedin,
            ] : null,
            'is_self' => $this->isSelf,
            'allow_connection_requests' => $this->privacy->allow_connection_requests,
            'connection_status' => $this->connectionStatus,
        ];
    }
}
