<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\LoginRequest as APILoginRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Resources\UserResource;
use App\Interfaces\AuthInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    use ResponseTrait;
    public function __construct(protected AuthInterface $authIterface) {}

    public function login(APILoginRequest $request)
    {
        $result = $this->authIterface->attemptLogin($request->validated());

        if (! $result) {
            return $this->jsonResponse(false, 'Invalid credentials.', null);
        }

        return $this->jsonResponse(true, 'Logged in successfully.', [
            'user' => new UserResource($result['user']),
            'token' => $result['token'],
        ]);
    }

    public function logout(Request $request)
    {
        $this->authIterface->logout($request->user());

        return $this->jsonResponse(true, 'Logged out successfully.');
    }

    public function profile(Request $request)
    {
        return $this->jsonResponse(true, '', new UserResource($request->user()->load('role.permissions')));
    }
}
