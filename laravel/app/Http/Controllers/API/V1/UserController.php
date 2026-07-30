<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\StoreUserRequest;
use App\Http\Requests\API\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Interfaces\UserInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;

class UserController extends Controller
{
    use ResponseTrait;
    public function __construct(protected UserInterface $userRepository) {}

    public function index(Request $request)
    {
        return UserResource::collection(
            $this->userRepository->all($request->only(['search', 'role_id', 'per_page']))
        );
    }

    public function show(int $id)
    {
        $user = $this->userRepository->find($id);

        return $user ? new UserResource($user) : $this->jsonResponse(false, 'User not found.', null, 404);
    }

    public function store(StoreUserRequest $request)
    {
        $user = $this->userRepository->create($request->validated());

        return $this->jsonResponse(true, 'User created successfully.', new UserResource($user), 201);
    }

    public function update(UpdateUserRequest $request, int $id)
    {
        $user = $this->userRepository->update($id, $request->validated());

        return $this->jsonResponse(true, 'User updated successfully.', new UserResource($user));
    }

    public function destroy(int $id)
    {
        $this->userRepository->delete($id);

        return $this->jsonResponse(true, 'User deleted successfully.');
    }
}
