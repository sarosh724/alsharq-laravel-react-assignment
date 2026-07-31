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
use OpenApi\Attributes as OA; // Add this line

class RoleController extends Controller
{
    use ResponseTrait;
    public function __construct(protected RoleInterface $roleRepository) {}

    #[OA\Get(
        path: '/roles',
        summary: 'Get all roles',
        tags: ['Roles'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'search',
                description: 'Search term for roles',
                in: 'query',
                required: false,
                schema: new OA\Schema(type: 'string')
            ),
            new OA\Parameter(
                name: 'per_page',
                description: 'Number of roles per request',
                in: 'query',
                required: false,
                schema: new OA\Schema(type: 'integer', default: 15)
            ),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Successful operation',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(ref: '#/components/schemas/Role')
                )
            )
        ]
    )]
    public function index(Request $request)
    {
        return RoleResource::collection(
            $this->roleRepository->all($request->only(['search', 'per_page']))
        );
    }

    #[OA\Get(
        path: '/roles/{id}',
        summary: 'Get a specific role by ID',
        tags: ['Roles'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the role',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer', format: 'int64')
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Successful operation',
                content: new OA\JsonContent(ref: '#/components/schemas/Role')
            ),
            new OA\Response(
                response: 404,
                description: 'Role not found',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function show(int $id)
    {
        $role = $this->roleRepository->find($id);

        return $role ? new RoleResource($role) : $this->jsonResponse(false, 'Role not found.', null, 404);
    }

    #[OA\Post(
        path: '/roles',
        summary: 'Create a new role',
        tags: ['Roles'],
        security: [
            ['sanctum' => []]
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['name', 'slug'],
                properties: [
                    new OA\Property(property: 'name', type: 'string', example: 'Manager'),
                    new OA\Property(property: 'slug', type: 'string', example: 'manager')
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Role created successfully',
                content: new OA\JsonContent(ref: '#/components/schemas/Role')
            ),
            new OA\Response(
                response: 400,
                description: 'Validation error or creation failed',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function store(StoreRoleRequest $request)
    {
        $role = $this->roleRepository->create($request->validated());

        return $this->jsonResponse(true, 'Role created successfully.', new RoleResource($role), 201);
    }

    #[OA\Put(
        path: '/roles/{id}',
        summary: 'Update an existing role',
        tags: ['Roles'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the role',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer', format: 'int64')
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(property: 'name', type: 'string', example: 'Senior Manager'),
                    new OA\Property(property: 'slug', type: 'string', example: 'senior-manager')
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Role updated successfully',
                content: new OA\JsonContent(ref: '#/components/schemas/Role')
            ),
            new OA\Response(
                response: 400,
                description: 'Validation error or update failed',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            ),
            new OA\Response(
                response: 404,
                description: 'Role not found',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function update(UpdateRoleRequest $request, int $id)
    {
        $role = $this->roleRepository->update($id, $request->validated());

        return $this->jsonResponse(true, 'Role updated successfully.', new RoleResource($role));
    }

    #[OA\Delete(
        path: '/roles/{id}',
        summary: 'Delete a role',
        tags: ['Roles'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the role to delete',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer', format: 'int64')
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Role deleted successfully',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            ),
            new OA\Response(
                response: 404,
                description: 'Role not found',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function destroy(int $id)
    {
        $this->roleRepository->delete($id);

        return $this->jsonResponse(true, 'Role deleted successfully.');
    }

    #[OA\Post(
        path: '/roles/{id}/permissions',
        summary: 'Assign permissions to a role',
        tags: ['Roles'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the role',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer', format: 'int64')
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['permission_ids'],
                properties: [
                    new OA\Property(
                        property: 'permission_ids',
                        type: 'array',
                        description: 'Array of permission IDs to assign',
                        items: new OA\Items(type: 'integer', example: 1)
                    )
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Permissions assigned successfully',
                content: new OA\JsonContent(ref: '#/components/schemas/Role')
            ),
            new OA\Response(
                response: 400,
                description: 'Validation error',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            ),
            new OA\Response(
                response: 404,
                description: 'Role not found',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function assignPermissions(AssignPermissionsRequest $request, int $id)
    {
        $role = $this->roleRepository->assignPermissions($id, $request->validated()['permission_ids']);

        return $this->jsonResponse(true, 'Permissions assigned successfully.', new RoleResource($role));
    }
}
