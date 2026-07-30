<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\AssignPermissionsRequest;
use App\Http\Requests\API\StoreRoleRequest;
use App\Http\Requests\API\UpdateRoleRequest;
use App\Http\Resources\RoleResource;
use App\Interfaces\RoleInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;

class RoleController extends Controller
{
    use ResponseTrait;
    public function __construct(protected RoleInterface $roleRepository) {}

    public function index(Request $request)
    {
        return RoleResource::collection(
            $this->roleRepository->all($request->only(['search', 'per_page']))
        );
    }

    public function show(int $id)
    {
        $role = $this->roleRepository->find($id);

        return $role ? new RoleResource($role) : $this->jsonResponse(false, 'Role not found.', null, 404);
    }

    public function store(StoreRoleRequest $request)
    {
        $role = $this->roleRepository->create($request->validated());

        return $this->jsonResponse(true, 'Role created successfully.', new RoleResource($role), 201);
    }

    public function update(UpdateRoleRequest $request, int $id)
    {
        $role = $this->roleRepository->update($id, $request->validated());

        return $this->jsonResponse(true, 'Role updated successfully.', new RoleResource($role));
    }

    public function destroy(int $id)
    {
        $this->roleRepository->delete($id);

        return $this->jsonResponse(true, 'Role deleted successfully.');
    }

    public function assignPermissions(AssignPermissionsRequest $request, int $id)
    {
        $role = $this->roleRepository->assignPermissions($id, $request->validated()['permission_ids']);

        return $this->jsonResponse(true, 'Permissions assigned successfully.', new RoleResource($role));
    }
}
