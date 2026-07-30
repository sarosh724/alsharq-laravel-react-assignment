<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\StorePageRequest;
use App\Http\Requests\API\UpdatePageRequest;
use App\Http\Resources\PageResource;
use App\Interfaces\PageInterface;
use App\Traits\ResponseTrait;
use Illuminate\Http\Request;

class PageController extends Controller
{
    use ResponseTrait;
    public function __construct(protected PageInterface $pageInterface) {}

    public function index(Request $request)
    {
        return PageResource::collection(
            $this->pageInterface->all($request->only(['search', 'menu_id', 'status', 'per_page']))
        );
    }

    public function show(int $id)
    {
        $page = $this->pageInterface->find($id);

        return $page ? new PageResource($page) : $this->jsonResponse(false, 'Page not found.', null, 404);
    }

    public function store(StorePageRequest $request)
    {
        $data = $request->validated();
        $data['cover_image'] = $request->file('cover_image');
        $data['created_by'] = $request->user()->id;
        $data['updated_by'] = $request->user()->id;

        $page = $this->pageInterface->create($data);

        return $this->jsonResponse(true, 'Page created successfully.', new PageResource($page), 201);
    }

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

    public function destroy(int $id)
    {
        $this->pageInterface->delete($id);

        return $this->jsonResponse(true, 'Page deleted successfully.');
    }

    public function restore(int $id)
    {
        $page = $this->pageInterface->restore($id);

        return $this->jsonResponse(true, 'Page restored successfully.', new PageResource($page));
    }
}
