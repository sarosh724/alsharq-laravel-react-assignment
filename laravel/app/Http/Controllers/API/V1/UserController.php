<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\StoreUserRequest;
use App\Http\Requests\API\UpdateUserRequest;
use App\Http\Resources\UserResource;
use App\Interfaces\UserInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class UserController extends Controller
{
    use ResponseTrait;

    public function __construct(
        protected UserInterface $userRepository
    ) {}

    #[OA\Get(
        path: '/users',
        summary: 'Get all users',
        description: 'Return a paginated list of users with optional search and role filtering.',
        tags: ['Users'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'search',
                description: 'Search users by name or email.',
                in: 'query',
                required: false,
                schema: new OA\Schema(
                    type: 'string',
                    example: 'john'
                )
            ),
            new OA\Parameter(
                name: 'role_id',
                description: 'Filter users by role ID.',
                in: 'query',
                required: false,
                schema: new OA\Schema(
                    type: 'integer',
                    format: 'int64',
                    example: 1
                )
            ),
            new OA\Parameter(
                name: 'per_page',
                description: 'Number of users per page.',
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
                description: 'Users retrieved successfully',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(
                        ref: '#/components/schemas/User'
                    )
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            ),
            new OA\Response(
                response: 403,
                description: 'Forbidden'
            )
        ]
    )]
    public function index(Request $request)
    {
        return UserResource::collection(
            $this->userRepository->all(
                $request->only([
                    'search',
                    'role_id',
                    'per_page',
                ])
            )
        );
    }

    #[OA\Get(
        path: '/users/{id}',
        summary: 'Get a user',
        description: 'Return a user by ID.',
        tags: ['Users'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'User ID.',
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
                description: 'User retrieved successfully',
                content: new OA\JsonContent(
                    ref: '#/components/schemas/User'
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            ),
            new OA\Response(
                response: 403,
                description: 'Forbidden'
            ),
            new OA\Response(
                response: 404,
                description: 'User not found',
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
                            example: 'User not found.'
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
        $user = $this->userRepository->find($id);

        return $user
            ? new UserResource($user)
            : $this->jsonResponse(
                false,
                'User not found.',
                null,
                404
            );
    }

    #[OA\Post(
        path: '/users',
        summary: 'Create a user',
        description: 'Create a new user.',
        tags: ['Users'],
        security: [
            ['sanctum' => []]
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: [
                    'name',
                    'email',
                    'password',
                    'role_id',
                ],
                properties: [
                    new OA\Property(
                        property: 'name',
                        type: 'string',
                        example: 'John Doe'
                    ),
                    new OA\Property(
                        property: 'email',
                        type: 'string',
                        format: 'email',
                        example: 'john@example.com'
                    ),
                    new OA\Property(
                        property: 'password',
                        type: 'string',
                        format: 'password',
                        example: 'password'
                    ),
                    new OA\Property(
                        property: 'password_confirmation',
                        type: 'string',
                        format: 'password',
                        example: 'password'
                    ),
                    new OA\Property(
                        property: 'role_id',
                        type: 'integer',
                        format: 'int64',
                        example: 1
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'User created successfully',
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
                            example: 'User created successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            ref: '#/components/schemas/User'
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            ),
            new OA\Response(
                response: 403,
                description: 'Forbidden'
            ),
            new OA\Response(
                response: 422,
                description: 'Validation error'
            )
        ]
    )]
    public function store(StoreUserRequest $request)
    {
        $user = $this->userRepository->create(
            $request->validated()
        );

        return $this->jsonResponse(
            true,
            'User created successfully.',
            new UserResource($user),
            201
        );
    }

    #[OA\Put(
        path: '/users/{id}',
        summary: 'Update a user',
        description: 'Update an existing user.',
        tags: ['Users'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'User ID.',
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
                properties: [
                    new OA\Property(
                        property: 'name',
                        type: 'string',
                        example: 'John Smith'
                    ),
                    new OA\Property(
                        property: 'email',
                        type: 'string',
                        format: 'email',
                        example: 'john.smith@example.com'
                    ),
                    new OA\Property(
                        property: 'password',
                        type: 'string',
                        format: 'password',
                        nullable: true,
                        example: 'new-password'
                    ),
                    new OA\Property(
                        property: 'password_confirmation',
                        type: 'string',
                        format: 'password',
                        nullable: true,
                        example: 'new-password'
                    ),
                    new OA\Property(
                        property: 'role_id',
                        type: 'integer',
                        format: 'int64',
                        example: 1
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'User updated successfully',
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
                            example: 'User updated successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            ref: '#/components/schemas/User'
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            ),
            new OA\Response(
                response: 403,
                description: 'Forbidden'
            ),
            new OA\Response(
                response: 404,
                description: 'User not found'
            ),
            new OA\Response(
                response: 422,
                description: 'Validation error'
            )
        ]
    )]
    public function update(
        UpdateUserRequest $request,
        int $id
    ) {
        $user = $this->userRepository->update(
            $id,
            $request->validated()
        );

        return $this->jsonResponse(
            true,
            'User updated successfully.',
            new UserResource($user)
        );
    }

    #[OA\Delete(
        path: '/users/{id}',
        summary: 'Delete a user',
        description: 'Delete a user by ID.',
        tags: ['Users'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'User ID.',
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
                description: 'User deleted successfully',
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
                            example: 'User deleted successfully.'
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
                response: 403,
                description: 'Forbidden'
            ),
            new OA\Response(
                response: 404,
                description: 'User not found'
            )
        ]
    )]
    public function destroy(int $id)
    {
        $this->userRepository->delete($id);

        return $this->jsonResponse(
            true,
            'User deleted successfully.'
        );
    }
}
