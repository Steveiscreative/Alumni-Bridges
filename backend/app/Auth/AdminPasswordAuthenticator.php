<?php

namespace App\Auth;

use App\Models\Legacy\Admin;
use Illuminate\Support\Facades\Hash;

class AdminPasswordAuthenticator
{
    private const DUMMY_PASSWORD_HASH = '$2y$12$ixSwujHxDaeUGU70jfbe6et89bZ88RNnKYgOuataoI7xdETFkPHm.';

    public function attempt(string $email, string $password): ?Admin
    {
        $matches = Admin::query()
            ->whereRaw('LOWER(email) = ?', [strtolower(trim($email))])
            ->limit(2)
            ->get();
        $admin = $matches->count() === 1 ? $matches->first() : null;

        if (! $admin || $admin->pwd === null) {
            Hash::check($password, self::DUMMY_PASSWORD_HASH);

            return null;
        }

        $storedPassword = $admin->pwd;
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

        if ($admin->role_id <= 1) {
            return null;
        }

        if ($isLegacyHash || Hash::needsRehash($storedPassword)) {
            $admin->forceFill(['pwd' => Hash::make($password)])->save();
        }

        return $admin;
    }
}
