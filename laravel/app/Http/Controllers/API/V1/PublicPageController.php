<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\MenuResource;
use App\Http\Resources\PageResource;
use App\Interfaces\MenuInterface;
use App\Interfaces\PageInterface;
use Illuminate\Http\Request;

class PublicPageController extends Controller
{
    public function __construct(
        protected PageInterface $pageRepository,
        protected MenuInterface $menuRepository,
    ) {}

    public function menus()
    {
        return MenuResource::collection($this->menuRepository->all());
    }

    public function index(Request $request)
    {
        return PageResource::collection(
            $this->pageRepository->allPublished($request->only(['search', 'menu_id', 'per_page']))
        );
    }

    public function show(string $slug)
    {
        $page = $this->pageRepository->findPublished($slug);

        return $page ? new PageResource($page) : api_response(false, 'Page not found.', null, 404);
    }
}
