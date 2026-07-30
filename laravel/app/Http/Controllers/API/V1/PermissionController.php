<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\StorePermissionRequest;
use App\Http\Requests\API\UpdatePermissionRequest;
use App\Http\Resources\PermissionResource;
use App\Interfaces\PermissionInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;

class PermissionController extends Controller
{
    use ResponseTrait;
    public function __construct(protected PermissionInterface $permissionRepository) {}

    public function index(Request $request)
    {
        return PermissionResource::collection(
            $this->permissionRepository->all($request->only(['search', 'per_page']))
        );
    }

    public function show(int $id)
    {
        $permission = $this->permissionRepository->find($id);

        return $permission ? new PermissionResource($permission) : $this->jsonResponse(false, 'Permission not found.', null, 404);
    }

    public function store(StorePermissionRequest $request)
    {
        $permission = $this->permissionRepository->create($request->validated());

        return $this->jsonResponse(true, 'Permission created successfully.', new PermissionResource($permission), 201);
    }

    public function update(UpdatePermissionRequest $request, int $id)
    {
        $permission = $this->permissionRepository->update($id, $request->validated());

        return $this->jsonResponse(true, 'Permission updated successfully.', new PermissionResource($permission));
    }

    public function destroy(int $id)
    {
        $this->permissionRepository->delete($id);

        return $this->jsonResponse(true, 'Permission deleted successfully.');
    }
}
