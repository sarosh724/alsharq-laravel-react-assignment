<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\StorePermissionRequest;
use App\Http\Requests\API\UpdatePermissionRequest;
use App\Http\Resources\PermissionResource;
use App\Interfaces\PermissionInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class PermissionController extends Controller
{
    use ResponseTrait;

    public function __construct(
        protected PermissionInterface $permissionRepository
    ) {}

    #[OA\Get(
        path: '/permissions',
        summary: 'Get all permissions',
        description: 'Return a paginated list of permissions with optional search.',
        tags: ['Permissions'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'search',
                description: 'Search permissions by name or slug.',
                in: 'query',
                required: false,
                schema: new OA\Schema(
                    type: 'string',
                    example: 'view'
                )
            ),
            new OA\Parameter(
                name: 'per_page',
                description: 'Number of permissions per page.',
                in: 'query',
                required: false,
                schema: new OA\Schema(
                    type: 'integer',
                    minimum: 1,
                    maximum: 100,
                    example: 10
                )
            ),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Permissions retrieved successfully',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(
                        ref: '#/components/schemas/Permission'
                    )
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            )
        ]
    )]
    public function index(Request $request)
    {
        return PermissionResource::collection(
            $this->permissionRepository->all(
                $request->only([
                    'search',
                    'per_page',
                ])
            )
        );
    }

    #[OA\Get(
        path: '/permissions/{id}',
        summary: 'Get a permission',
        description: 'Return a permission by its ID.',
        tags: ['Permissions'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'Permission ID.',
                in: 'path',
                required: true,
                schema: new OA\Schema(
                    type: 'integer',
                    format: 'int64',
                    example: 1
                )
            ),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Permission retrieved successfully',
                content: new OA\JsonContent(
                    ref: '#/components/schemas/Permission'
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            ),
            new OA\Response(
                response: 404,
                description: 'Permission not found',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(
                            property: 'status',
                            type: 'boolean',
                            example: false
                        ),
                        new OA\Property(
                            property: 'message',
                            type: 'string',
                            example: 'Permission not found.'
                        ),
                        new OA\Property(
                            property: 'data',
                            nullable: true,
                            example: null
                        ),
                    ]
                )
            )
        ]
    )]
    public function show(int $id)
    {
        $permission = $this->permissionRepository->find($id);

        return $permission
            ? new PermissionResource($permission)
            : $this->jsonResponse(
                false,
                'Permission not found.',
                null,
                404
            );
    }

    #[OA\Post(
        path: '/permissions',
        summary: 'Create a permission',
        description: 'Create a new permission.',
        tags: ['Permissions'],
        security: [
            ['sanctum' => []]
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: [
                    'name',
                    'slug',
                ],
                properties: [
                    new OA\Property(
                        property: 'name',
                        type: 'string',
                        example: 'View Users'
                    ),
                    new OA\Property(
                        property: 'slug',
                        type: 'string',
                        example: 'view-users'
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Permission created successfully',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(
                            property: 'status',
                            type: 'boolean',
                            example: true
                        ),
                        new OA\Property(
                            property: 'message',
                            type: 'string',
                            example: 'Permission created successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            ref: '#/components/schemas/Permission'
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            ),
            new OA\Response(
                response: 422,
                description: 'Validation error'
            )
        ]
    )]
    public function store(StorePermissionRequest $request)
    {
        $permission = $this->permissionRepository->create(
            $request->validated()
        );

        return $this->jsonResponse(
            true,
            'Permission created successfully.',
            new PermissionResource($permission),
            201
        );
    }

    #[OA\Put(
        path: '/permissions/{id}',
        summary: 'Update a permission',
        description: 'Update an existing permission.',
        tags: ['Permissions'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'Permission ID.',
                in: 'path',
                required: true,
                schema: new OA\Schema(
                    type: 'integer',
                    format: 'int64',
                    example: 1
                )
            ),
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: [
                    'name',
                    'slug',
                ],
                properties: [
                    new OA\Property(
                        property: 'name',
                        type: 'string',
                        example: 'Manage Users'
                    ),
                    new OA\Property(
                        property: 'slug',
                        type: 'string',
                        example: 'manage-users'
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Permission updated successfully',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(
                            property: 'status',
                            type: 'boolean',
                            example: true
                        ),
                        new OA\Property(
                            property: 'message',
                            type: 'string',
                            example: 'Permission updated successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            ref: '#/components/schemas/Permission'
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            ),
            new OA\Response(
                response: 404,
                description: 'Permission not found'
            ),
            new OA\Response(
                response: 422,
                description: 'Validation error'
            )
        ]
    )]
    public function update(
        UpdatePermissionRequest $request,
        int $id
    ) {
        $permission = $this->permissionRepository->update(
            $id,
            $request->validated()
        );

        return $this->jsonResponse(
            true,
            'Permission updated successfully.',
            new PermissionResource($permission)
        );
    }

    #[OA\Delete(
        path: '/permissions/{id}',
        summary: 'Delete a permission',
        description: 'Delete a permission by its ID.',
        tags: ['Permissions'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'Permission ID.',
                in: 'path',
                required: true,
                schema: new OA\Schema(
                    type: 'integer',
                    format: 'int64',
                    example: 1
                )
            ),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Permission deleted successfully',
                content: new OA\JsonContent(
                    properties: [
                        new OA\Property(
                            property: 'status',
                            type: 'boolean',
                            example: true
                        ),
                        new OA\Property(
                            property: 'message',
                            type: 'string',
                            example: 'Permission deleted successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            nullable: true,
                            example: null
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            ),
            new OA\Response(
                response: 404,
                description: 'Permission not found'
            )
        ]
    )]
    public function destroy(int $id)
    {
        $this->permissionRepository->delete($id);

        return $this->jsonResponse(
            true,
            'Permission deleted successfully.'
        );
    }
}
