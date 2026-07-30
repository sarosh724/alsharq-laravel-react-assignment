<?php

namespace App\Interfaces;

use App\Models\User;

interface AuthInterface
{
    public function attemptLogin(array $credentials): ?array;

    public function logout(User $user): void;
}
