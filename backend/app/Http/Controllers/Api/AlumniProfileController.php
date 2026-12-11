<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CommunityProfileResource;
use App\Models\Legacy\AlumniConnection;
use App\Models\Legacy\Alumnus;
use App\Models\Legacy\CommunityPrivacy;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AlumniProfileController extends Controller
{
    public function show(Request $request, Alumnus $alumnus): JsonResponse
    {
        $viewer = $request->user('web');
        $isSelf = (int) $viewer->student_id === (int) $alumnus->student_id;
        $privacy = $this->privacy($alumnus);

        abort_unless($isSelf || $privacy->discoverable, 404);

        $connection = AlumniConnection::query()
            ->where(function ($query) use ($viewer, $alumnus): void {
                $query
                    ->where([
                        'requester_student_id' => $viewer->student_id,
                        'recipient_student_id' => $alumnus->student_id,
                    ])
                    ->orWhere([
                        'requester_student_id' => $alumnus->student_id,
                        'recipient_student_id' => $viewer->student_id,
                    ]);
            })
            ->first();

        $connectionStatus = match (true) {
            $isSelf => 'self',
            $connection?->status === 'accepted' => 'connected',
            $connection?->status === 'pending' && (int) $connection->requester_student_id === (int) $viewer->student_id => 'pending_sent',
            $connection?->status === 'pending' => 'pending_received',
            default => 'none',
        };

        $alumnus->loadMissing('socialMedia');

        return response()->json([
            'data' => (new CommunityProfileResource(
                $alumnus,
                $privacy,
                $isSelf,
                $connectionStatus,
            ))->resolve(),
            'connection_id' => $connection?->id,
        ]);
    }

    private function privacy(Alumnus $alumnus): CommunityPrivacy
    {
        return $alumnus->privacy()->firstOrNew([], [
            'student_id' => $alumnus->student_id,
            'discoverable' => true,
            'show_email' => false,
            'show_location' => true,
            'show_social_links' => true,
            'allow_connection_requests' => true,
            'headline' => null,
            'bio' => null,
        ]);
    }
}
