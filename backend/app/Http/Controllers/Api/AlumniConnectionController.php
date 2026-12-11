<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Community\StoreConnectionRequest;
use App\Models\Legacy\AlumniConnection;
use App\Models\Legacy\Alumnus;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Validation\ValidationException;

class AlumniConnectionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $studentId = (int) $request->user('web')->student_id;
        $connections = AlumniConnection::query()
            ->where('requester_student_id', $studentId)
            ->orWhere('recipient_student_id', $studentId)
            ->orderByDesc('created_at')
            ->get();
        $alumniIds = $connections
            ->map(fn (AlumniConnection $connection) => (int) $connection->requester_student_id === $studentId
                ? (int) $connection->recipient_student_id
                : (int) $connection->requester_student_id)
            ->unique();
        $people = Alumnus::query()
            ->whereIn('student_id', $alumniIds)
            ->get()
            ->keyBy('student_id');

        $serialize = fn (AlumniConnection $connection) => $this->serialize($connection, $studentId, $people);

        return response()->json([
            'incoming' => $connections
                ->where('recipient_student_id', $studentId)
                ->where('status', 'pending')
                ->map($serialize)
                ->values(),
            'outgoing' => $connections
                ->where('requester_student_id', $studentId)
                ->where('status', 'pending')
                ->map($serialize)
                ->values(),
            'connections' => $connections
                ->where('status', 'accepted')
                ->map($serialize)
                ->values(),
        ]);
    }

    public function store(StoreConnectionRequest $request): JsonResponse
    {
        $viewer = $request->user('web');
        $recipient = Alumnus::query()
            ->where('student_id', $request->validated('student_id'))
            ->firstOrFail();

        if ((int) $viewer->student_id === (int) $recipient->student_id) {
            throw ValidationException::withMessages([
                'student_id' => 'You cannot connect with yourself.',
            ]);
        }

        $privacy = $recipient->privacy()->first();
        if ($privacy && ! $privacy->discoverable) {
            abort(404);
        }
        if ($privacy && ! $privacy->allow_connection_requests) {
            throw ValidationException::withMessages([
                'student_id' => 'This alumnus is not accepting connection requests.',
            ]);
        }

        $existing = AlumniConnection::query()
            ->where(function ($query) use ($viewer, $recipient): void {
                $query
                    ->where([
                        'requester_student_id' => $viewer->student_id,
                        'recipient_student_id' => $recipient->student_id,
                    ])
                    ->orWhere([
                        'requester_student_id' => $recipient->student_id,
                        'recipient_student_id' => $viewer->student_id,
                    ]);
            })
            ->exists();

        if ($existing) {
            throw ValidationException::withMessages([
                'student_id' => 'A connection or request already exists.',
            ])->status(409);
        }

        $connection = AlumniConnection::query()->create([
            'requester_student_id' => $viewer->student_id,
            'recipient_student_id' => $recipient->student_id,
            'message' => filled($request->validated('message'))
                ? trim((string) $request->validated('message'))
                : null,
            'status' => 'pending',
        ]);

        return response()->json([
            'id' => $connection->id,
            'status' => 'pending',
        ], 201);
    }

    public function accept(Request $request, AlumniConnection $connection): JsonResponse
    {
        abort_unless(
            (int) $connection->recipient_student_id === (int) $request->user('web')->student_id,
            403,
        );
        abort_unless($connection->status === 'pending', 409);

        $connection->forceFill([
            'status' => 'accepted',
            'responded_at' => now(),
        ])->save();

        return response()->json(['status' => 'accepted']);
    }

    public function destroy(Request $request, AlumniConnection $connection): JsonResponse
    {
        $studentId = (int) $request->user('web')->student_id;
        abort_unless(
            in_array($studentId, [
                (int) $connection->requester_student_id,
                (int) $connection->recipient_student_id,
            ], true),
            403,
        );

        $connection->delete();

        return response()->json(status: 204);
    }

    /**
     * @param  Collection<int, Alumnus>  $people
     * @return array<string, mixed>
     */
    private function serialize(AlumniConnection $connection, int $studentId, $people): array
    {
        $otherId = (int) $connection->requester_student_id === $studentId
            ? (int) $connection->recipient_student_id
            : (int) $connection->requester_student_id;
        $person = $people->get($otherId);

        return [
            'id' => $connection->id,
            'status' => $connection->status,
            'message' => $connection->message,
            'direction' => (int) $connection->recipient_student_id === $studentId
                ? 'incoming'
                : 'outgoing',
            'requested_at' => $connection->created_at,
            'person' => $person ? [
                'id' => $person->id,
                'student_id' => $person->student_id,
                'first_name' => $person->first_name,
                'last_name' => $person->last_name,
                'department' => $person->department,
                'graduation_year' => $person->graduation_year,
            ] : null,
        ];
    }
}
