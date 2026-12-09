<?php

namespace App\Auth;

use App\Models\Legacy\Alumnus;
use Illuminate\Support\Facades\Hash;

class LegacyPasswordAuthenticator
{
    private const DUMMY_PASSWORD_HASH = '$2y$12$ixSwujHxDaeUGU70jfbe6et89bZ88RNnKYgOuataoI7xdETFkPHm.';

    public function attempt(string $identifier, string $password): ?Alumnus
    {
        $identifier = trim($identifier);
        $query = ctype_digit($identifier)
            ? Alumnus::query()->where('student_id', $identifier)
            : Alumnus::query()->whereRaw('LOWER(email) = ?', [strtolower($identifier)]);

        $matches = $query->limit(2)->get();
        $alumnus = $matches->count() === 1 ? $matches->first() : null;

        if (! $alumnus || $alumnus->pwd === null) {
            Hash::check($password, self::DUMMY_PASSWORD_HASH);

            return null;
        }

        $storedPassword = $alumnus->pwd;
        $isLegacyHash = (bool) preg_match('/^[a-f0-9]{32}$/i', $storedPassword);

        $valid = $isLegacyHash
            ? hash_equals(strtolower($storedPassword), md5($password))
            : Hash::check($password, $storedPassword);

        if (! $valid) {
            if ($isLegacyHash) {
                Hash::check($password, self::DUMMY_PASSWORD_HASH);
            }

            return null;
        }

        if ($isLegacyHash || Hash::needsRehash($storedPassword)) {
            $alumnus->forceFill(['pwd' => Hash::make($password)])->save();
        }

        return $alumnus;
    }
}
