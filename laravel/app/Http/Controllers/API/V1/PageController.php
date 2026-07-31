<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\StorePageRequest;
use App\Http\Requests\API\UpdatePageRequest;
use App\Http\Resources\PageResource;
use App\Interfaces\PageInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;
use OpenApi\Attributes as OA; // Add this line

class PageController extends Controller
{
    use ResponseTrait;
    public function __construct(protected PageInterface $pageInterface) {}

    #[OA\Get(
        path: '/pages',
        summary: 'Get all pages',
        tags: ['Pages'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'search',
                description: 'Search term for pages',
                in: 'query',
                required: false,
                schema: new OA\Schema(type: 'string')
            ),
            new OA\Parameter(
                name: 'menu_id',
                description: 'Filter pages by menu ID',
                in: 'query',
                required: false,
                schema: new OA\Schema(type: 'integer')
            ),
            new OA\Parameter(
                name: 'status',
                description: 'Filter pages by status (draft or published)',
                in: 'query',
                required: false,
                schema: new OA\Schema(type: 'string', enum: ['draft', 'published'])
            ),
            new OA\Parameter(
                name: 'per_page',
                description: 'Number of pages per request',
                in: 'query',
                required: false,
                schema: new OA\Schema(type: 'integer', default: 15)
            ),
            new OA\Parameter(
                name: 'include_trashed',
                description: 'Include soft-deleted pages',
                in: 'query',
                required: false,
                schema: new OA\Schema(type: 'boolean', default: false)
            ),
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Successful operation',
                content: new OA\JsonContent(
                    type: 'array',
                    items: new OA\Items(ref: '#/components/schemas/Page')
                )
            )
        ]
    )]
    public function index(Request $request)
    {
        return PageResource::collection(
            $this->pageInterface->all($request->only(['search', 'menu_id', 'status', 'per_page', 'include_trashed']))
        );
    }

    #[OA\Get(
        path: '/pages/{id}',
        summary: 'Get a specific page by ID',
        tags: ['Pages'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the page',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer', format: 'int64')
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Successful operation',
                content: new OA\JsonContent(ref: '#/components/schemas/Page')
            ),
            new OA\Response(
                response: 404,
                description: 'Page not found',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function show(int $id)
    {
        $page = $this->pageInterface->find($id);

        return $page ? new PageResource($page) : $this->jsonResponse(false, 'Page not found.', null, 404);
    }

    #[OA\Post(
        path: '/pages',
        summary: 'Create a new page',
        tags: ['Pages'],
        security: [
            ['sanctum' => []]
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\MediaType(
                mediaType: 'multipart/form-data',
                schema: new OA\Schema(
                    required: ['title', 'body', 'status'],
                    properties: [
                        new OA\Property(property: 'menu_id', type: 'integer', nullable: true, example: 1),
                        new OA\Property(property: 'title', type: 'string', example: 'New Page Title'),
                        new OA\Property(property: 'slug', type: 'string', example: 'new-page-title'),
                        new OA\Property(property: 'body', type: 'string', example: 'Content of the new page.'),
                        new OA\Property(property: 'cover_image', type: 'string', format: 'binary', nullable: true, description: 'Cover image file'),
                        new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'draft'),
                        new OA\Property(property: 'publish_date', type: 'string', format: 'date-time', nullable: true, example: '2023-01-01T12:00:00Z'),
                    ]
                )
            )
        ),
        responses: [
            new OA\Response(
                response: 201,
                description: 'Page created successfully',
                content: new OA\JsonContent(ref: '#/components/schemas/Page')
            ),
            new OA\Response(
                response: 400,
                description: 'Validation error or creation failed',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function store(StorePageRequest $request)
    {
        $data = $request->validated();
        $data['cover_image'] = $request->file('cover_image');
        $data['created_by'] = $request->user()->id;
        $data['updated_by'] = $request->user()->id;

        $page = $this->pageInterface->create($data);

        return $this->jsonResponse(true, 'Page created successfully.', new PageResource($page), 201);
    }

    #[OA\Post(
        path: '/pages/{id}',
        summary: 'Update an existing page',
        tags: ['Pages'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the page',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer', format: 'int64')
            ),
            new OA\Parameter(
                name: '_method',
                description: 'Override method for PUT/PATCH requests (use POST with this parameter)',
                in: 'query',
                required: true,
                schema: new OA\Schema(type: 'string', enum: ['PUT', 'PATCH'], example: 'PUT')
            )
        ],
        requestBody: new OA\RequestBody(
            required: true,
            content: new OA\MediaType(
                mediaType: 'multipart/form-data',
                schema: new OA\Schema(
                    properties: [
                        new OA\Property(property: 'menu_id', type: 'integer', nullable: true, example: 1),
                        new OA\Property(property: 'title', type: 'string', example: 'Updated Page Title'),
                        new OA\Property(property: 'slug', type: 'string', example: 'updated-page-title'),
                        new OA\Property(property: 'body', type: 'string', example: 'Updated content of the page.'),
                        new OA\Property(property: 'cover_image', type: 'string', format: 'binary', nullable: true, description: 'New cover image file'),
                        new OA\Property(property: 'status', type: 'string', enum: ['draft', 'published'], example: 'published'),
                        new OA\Property(property: 'publish_date', type: 'string', format: 'date-time', nullable: true, example: '2023-01-01T12:00:00Z'),
                    ]
                )
            )
        ),
        responses: [
            new OA\Response(
                response: 200,
                description: 'Page updated successfully',
                content: new OA\JsonContent(ref: '#/components/schemas/Page')
            ),
            new OA\Response(
                response: 400,
                description: 'Validation error or update failed',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            ),
            new OA\Response(
                response: 404,
                description: 'Page not found',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function update(UpdatePageRequest $request, int $id)
    {
        $data = $request->validated();

        if ($request->hasFile('cover_image')) {
            $data['cover_image'] = $request->file('cover_image');
        }

        $data['updated_by'] = $request->user()->id;

        $page = $this->pageInterface->update($id, $data);

        return $this->jsonResponse(true, 'Page updated successfully.', new PageResource($page));
    }

    #[OA\Delete(
        path: '/pages/{id}',
        summary: 'Delete a page',
        tags: ['Pages'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the page to delete',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer', format: 'int64')
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Page deleted successfully',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            ),
            new OA\Response(
                response: 404,
                description: 'Page not found',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function destroy(int $id)
    {
        $this->pageInterface->delete($id);

        return $this->jsonResponse(true, 'Page deleted successfully.');
    }

    #[OA\Post(
        path: '/pages/{id}/restore',
        summary: 'Restore a soft-deleted page',
        tags: ['Pages'],
        security: [
            ['sanctum' => []]
        ],
        parameters: [
            new OA\Parameter(
                name: 'id',
                description: 'ID of the page to restore',
                in: 'path',
                required: true,
                schema: new OA\Schema(type: 'integer', format: 'int64')
            )
        ],
        responses: [
            new OA\Response(
                response: 200,
                description: 'Page restored successfully',
                content: new OA\JsonContent(ref: '#/components/schemas/Page')
            ),
            new OA\Response(
                response: 404,
                description: 'Page not found',
                content: new OA\JsonContent(ref: '#/components/schemas/JsonResponse')
            )
        ]
    )]
    public function restore(int $id)
    {
        $page = $this->pageInterface->restore($id);

        return $this->jsonResponse(true, 'Page restored successfully.', new PageResource($page));
    }
}
