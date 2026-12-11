<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Community\UpdatePrivacyRequest;
use App\Http\Resources\CommunityPrivacyResource;
use App\Models\Legacy\CommunityPrivacy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CommunityPrivacyController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $privacy = $this->findOrDefault((int) $request->user('web')->student_id);

        return response()->json([
            'data' => (new CommunityPrivacyResource($privacy))->resolve(),
        ]);
    }

    public function update(UpdatePrivacyRequest $request): JsonResponse
    {
        $privacy = CommunityPrivacy::query()->updateOrCreate(
            ['student_id' => $request->user('web')->student_id],
            $request->validated(),
        );

        return response()->json([
            'data' => (new CommunityPrivacyResource($privacy))->resolve(),
        ]);
    }

    private function findOrDefault(int $studentId): CommunityPrivacy
    {
        return CommunityPrivacy::query()->firstOrNew(
            ['student_id' => $studentId],
            [
                'discoverable' => true,
                'show_email' => false,
                'show_location' => true,
                'show_social_links' => true,
                'allow_connection_requests' => true,
                'headline' => null,
                'bio' => null,
            ],
        );
    }
}
