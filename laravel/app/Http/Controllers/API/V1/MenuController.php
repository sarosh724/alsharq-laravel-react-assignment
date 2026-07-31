<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\ReorderMenuRequest;
use App\Http\Requests\API\StoreMenuRequest;
use App\Http\Requests\API\UpdateMenuRequest;
use App\Http\Resources\MenuResource;
use App\Interfaces\MenuInterface;
use App\Traits\ResponseTrait;
use OpenApi\Attributes as OA;

class MenuController extends Controller
{
    use ResponseTrait;

    public function __construct(
        protected MenuInterface $menuInterface
    ) {}

    #[OA\Get(
        path: '/menus',
        summary: 'Get all menu items',
        description: 'Return all menu items available to the authenticated user.',
        tags: ['Menus'],
        security: [
            ['sanctum' => []]
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Menu items retrieved successfully',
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
                            example: 'Menu items retrieved successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            type: 'array',
                            items: new OA\Items(
                                ref: '#/components/schemas/Menu'
                            )
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            )
        ]
    )]
    public function index()
    {
        return $this->jsonResponse(
            true,
            'Menu items retrieved successfully.',
            MenuResource::collection(
                $this->menuInterface->all()
            )
        );
    }

    #[OA\Get(
        path: '/menus/{id}',
        summary: 'Get a specific menu item',
        description: 'Return a menu item by its ID.',
        tags: ['Menus'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the menu item',
                in: 'path',
                required: true,
                schema: new OA\Schema(
                    type: 'integer',
                    format: 'int64',
                    example: 1
                )
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Menu item retrieved successfully',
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
                            example: 'Menu retrieved successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            ref: '#/components/schemas/Menu'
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
                description: 'Menu not found',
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
                            example: 'Menu not found.'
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
        $menu = $this->menuInterface->find($id);

        if (! $menu) {
            return $this->jsonResponse(
                false,
                'Menu not found.',
                null,
                404
            );
        }

        return $this->jsonResponse(
            true,
            'Menu retrieved successfully.',
            new MenuResource($menu)
        );
    }

    #[OA\Post(
        path: '/menus',
        summary: 'Create a new menu item',
        description: 'Create a new menu item.',
        tags: ['Menus'],
        security: [
            ['sanctum' => []]
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['name', 'slug', 'order'],
                properties: [
                    new OA\Property(
                        property: 'name',
                        type: 'string',
                        example: 'New Menu Item'
                    ),
                    new OA\Property(
                        property: 'slug',
                        type: 'string',
                        example: 'new-menu-item'
                    ),
                    new OA\Property(
                        property: 'parent_id',
                        type: 'integer',
                        nullable: true,
                        example: 1
                    ),
                    new OA\Property(
                        property: 'order',
                        type: 'integer',
                        example: 5
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Menu item created successfully',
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
                            example: 'Menu created successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            ref: '#/components/schemas/Menu'
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 400,
                description: 'Menu creation failed',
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
                            example: 'Unable to create menu.'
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
            new OA\Response(
                response: 401,
                description: 'Unauthenticated'
            )
        ]
    )]
    public function store(StoreMenuRequest $request)
    {
        $menu = $this->menuInterface->create(
            $request->validated()
        );

        return $this->jsonResponse(
            $menu['status'],
            $menu['message'],
            $menu['status']
                ? new MenuResource($menu['data'])
                : [],
            $menu['status'] ? 201 : 400
        );
    }

    #[OA\Put(
        path: '/menus/{id}',
        summary: 'Update an existing menu item',
        description: 'Update an existing menu item by ID.',
        tags: ['Menus'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the menu item',
                in: 'path',
                required: true,
                schema: new OA\Schema(
                    type: 'integer',
                    format: 'int64',
                    example: 1
                )
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                properties: [
                    new OA\Property(
                        property: 'name',
                        type: 'string',
                        example: 'Updated Menu Item'
                    ),
                    new OA\Property(
                        property: 'slug',
                        type: 'string',
                        example: 'updated-menu-item'
                    ),
                    new OA\Property(
                        property: 'parent_id',
                        type: 'integer',
                        nullable: true,
                        example: 1
                    ),
                    new OA\Property(
                        property: 'order',
                        type: 'integer',
                        example: 5
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Menu item updated successfully',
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
                            example: 'Menu updated successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            ref: '#/components/schemas/Menu'
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 400,
                description: 'Menu update failed',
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
                            example: 'Unable to update menu.'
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
                description: 'Menu not found',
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
                            example: 'Menu not found.'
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
            )
        ]
    )]
    public function update(
        UpdateMenuRequest $request,
        int $id
    ) {
        $menu = $this->menuInterface->update(
            $id,
            $request->validated()
        );

        return $this->jsonResponse(
            $menu['status'],
            $menu['message'],
            $menu['status']
                ? new MenuResource($menu['data'])
                : [],
            $menu['status'] ? 200 : 400
        );
    }

    #[OA\Delete(
        path: '/menus/{id}',
        summary: 'Delete a menu item',
        description: 'Delete a menu item by ID.',
        tags: ['Menus'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the menu item to delete',
                in: 'path',
                required: true,
                schema: new OA\Schema(
                    type: 'integer',
                    format: 'int64',
                    example: 1
                )
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Menu item deleted successfully',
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
                            example: 'Menu deleted successfully.'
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
                description: 'Menu not found',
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
                            example: 'Menu not found.'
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
    public function destroy(int $id)
    {
        $this->menuInterface->delete($id);

        return $this->jsonResponse(
            true,
            'Menu deleted successfully.'
        );
    }

    #[OA\Post(
        path: '/menus/reorder',
        summary: 'Reorder menu items',
        description: 'Update the display order of multiple menu items.',
        tags: ['Menus'],
        security: [
            ['sanctum' => []]
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\JsonContent(
                required: ['items'],
                properties: [
                    new OA\Property(
                        property: 'items',
                        type: 'array',
                        description: 'Array of menu item IDs and their new order.',
                        items: new OA\Items(
                            type: 'object',
                            required: ['id', 'order'],
                            properties: [
                                new OA\Property(
                                    property: 'id',
                                    type: 'integer',
                                    format: 'int64',
                                    example: 1
                                ),
                                new OA\Property(
                                    property: 'order',
                                    type: 'integer',
                                    example: 1
                                ),
                            ]
                        )
                    ),
                ]
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Menu order updated successfully',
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
                            example: 'Menu order updated successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            type: 'array',
                            items: new OA\Items(
                                ref: '#/components/schemas/Menu'
                            )
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 400,
                description: 'Validation error or reorder failed',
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
                            example: 'Unable to reorder menu items.'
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
                response: 422,
                description: 'Validation error'
            )
        ]
    )]
    public function reorder(ReorderMenuRequest $request)
    {
        $this->menuInterface->reorder(
            $request->validated()['items']
        );

        return $this->jsonResponse(
            true,
            'Menu order updated successfully.',
            MenuResource::collection(
                $this->menuInterface->all()
            )
        );
    }
}
