<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\LoginRequest as APILoginRequest;
use App\Http\Resources\UserResource;
use App\Interfaces\AuthInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class AuthController extends Controller
{
    use ResponseTrait;

    public function __construct(
        protected AuthInterface $authInterface
    ) {}

    #[OA\Post(
        path: '/login',
        summary: 'Login and obtain Sanctum token',
        description: 'Authenticate a user using email and password and return a Sanctum access token.',
        tags: ['Authentication'],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['email', 'password'],
                properties: [
                    new OA\Property(
                        property: 'email',
                        type: 'string',
                        format: 'email',
                        example: 'admin@example.com'
                    ),
                    new OA\Property(
                        property: 'password',
                        type: 'string',
                        format: 'password',
                        example: 'password'
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Login successful',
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
                            example: 'Logged in successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            type: 'object',
                            properties: [
                                new OA\Property(
                                    property: 'user',
                                    ref: '#/components/schemas/User'
                                ),
                                new OA\Property(
                                    property: 'token',
                                    type: 'string',
                                    example: '1|xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'
                                ),
                            ]
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Invalid credentials',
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
                            example: 'Invalid credentials.'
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
                response: 422,
                description: 'Validation error'
            ),
        ]
    )]
    public function login(APILoginRequest $request)
    {
        $result = $this->authInterface->attemptLogin(
            $request->validated()
        );

        if (! $result) {
            return $this->jsonResponse(
                false,
                'Invalid credentials.',
                null
            );
        }

        return $this->jsonResponse(
            true,
            'Logged in successfully.',
            [
                'user' => new UserResource($result['user']),
                'token' => $result['token'],
            ]
        );
    }

    #[OA\Post(
        path: '/logout',
        summary: 'Logout',
        description: 'Revoke the currently authenticated Sanctum token.',
        tags: ['Authentication'],
        security: [
            ['sanctum' => []]
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Logged out successfully',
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
                            example: 'Logged out successfully.'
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
        ]
    )]
    public function logout(Request $request)
    {
        $this->authInterface->logout(
            $request->user()
        );

        return $this->jsonResponse(
            true,
            'Logged out successfully.'
        );
    }

    #[OA\Get(
        path: '/profile',
        summary: 'Get authenticated user profile',
        description: 'Return the authenticated user profile including role and permissions.',
        tags: ['Authentication'],
        security: [
            ['sanctum' => []]
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'User profile retrieved successfully',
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
                            example: ''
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
        ]
    )]
    public function profile(Request $request)
    {
        $user = $request->user()->load(
            'role.permissions'
        );

        return $this->jsonResponse(
            true,
            '',
            new UserResource($user)
        );
    }
}

