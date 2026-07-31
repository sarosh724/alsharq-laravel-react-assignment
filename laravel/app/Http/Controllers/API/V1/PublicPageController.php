<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\MenuResource;
use App\Http\Resources\PageResource;
use App\Interfaces\MenuInterface;
use App\Interfaces\PageInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA;

class PublicPageController extends Controller
{
    use ResponseTrait;

    public function __construct(
        protected PageInterface $pageInterface,
        protected MenuInterface $menuInterface,
    ) {}

    #[OA\Get(
        path: '/public/menus',
        summary: 'Get public menus',
        description: 'Return all menu items available on the public website.',
        tags: ['Public Pages'],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Menus retrieved successfully',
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
                            example: 'Menus retrieved successfully.'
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
            )
        ]
    )]
    public function menus()
    {
        return $this->jsonResponse(
            true,
            'Menus retrieved successfully.',
            MenuResource::collection(
                $this->menuInterface->all()
            )
        );
    }

    #[OA\Get(
        path: '/public/pages',
        summary: 'Get published pages',
        description: 'Return published pages with optional search, menu filtering, and pagination.',
        tags: ['Public Pages'],
        parameters: [
            new OA\Parameter(
                name: 'search',
                description: 'Search pages by title, slug, or content.',
                in: 'query',
                required: false,
                schema: new OA\Schema(
                    type: 'string',
                    example: 'about'
                )
            ),
            new OA\Parameter(
                name: 'menu_id',
                description: 'Filter pages by menu ID.',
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
                description: 'Number of pages to return per page.',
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
                description: 'Published pages retrieved successfully',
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
                            example: 'Pages retrieved successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            type: 'array',
                            items: new OA\Items(
                                ref: '#/components/schemas/Page'
                            )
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
    public function index(Request $request)
    {
        return $this->jsonResponse(
            true,
            'Pages retrieved successfully.',
            PageResource::collection(
                $this->pageInterface->allPublished(
                    $request->only([
                        'search',
                        'menu_id',
                        'per_page',
                    ])
                )
            )
        );
    }

    #[OA\Get(
        path: '/public/pages/{slug}',
        summary: 'Get a published page',
        description: 'Return a published page by its slug.',
        tags: ['Public Pages'],
        parameters: [
            new OA\Parameter(
                name: 'slug',
                description: 'Unique page slug.',
                in: 'path',
                required: true,
                schema: new OA\Schema(
                    type: 'string',
                    example: 'about-us'
                )
            ),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Published page retrieved successfully',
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
                            example: 'Page retrieved successfully.'
                        ),
                        new OA\Property(
                            property: 'data',
                            ref: '#/components/schemas/Page'
                        ),
                    ]
                )
            ),
            new OA\Response(
                response: 404,
                description: 'Page not found',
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
                            example: 'Page not found.'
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
    public function show(string $slug)
    {
        $page = $this->pageInterface->findPublished($slug);

        if (! $page) {
            return $this->jsonResponse(
                false,
                'Page not found.',
                null,
                404
            );
        }

        return $this->jsonResponse(
            true,
            'Page retrieved successfully.',
            new PageResource($page)
        );
    }
}
