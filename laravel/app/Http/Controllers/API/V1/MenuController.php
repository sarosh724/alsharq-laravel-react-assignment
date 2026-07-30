<?php

namespace App\Http\Controllers\API\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\API\ReorderMenuRequest;
use App\Http\Requests\API\StoreMenuRequest;
use App\Http\Requests\API\UpdateMenuRequest;
use App\Http\Resources\MenuResource;
use App\Interfaces\MenuInterface;
use App\Traits\ResponseTrait;

class MenuController extends Controller
{
    use ResponseTrait;
    public function __construct(protected MenuInterface $menuInterface) {}

    public function index()
    {
         MenuResource::collection($this->menuInterface->all());
    }

    public function show(int $id)
    {
        $menu = $this->menuInterface->find($id);

        return $menu ? new MenuResource($menu) : $this->jsonResponse(false, 'Menu not found.', null, 404);
    }

    public function store(StoreMenuRequest $request)
    {
        $menu = $this->menuInterface->create($request->validated());

        return $this->jsonResponse($menu['status'], $menu['message'], $menu['status'] ? new MenuResource($menu['data']) : [], $menu['status'] ? 201 : 400);
    }

    public function update(UpdateMenuRequest $request, int $id)
    {
        $menu = $this->menuInterface->update($id, $request->validated());
        
        return $this->jsonResponse($menu['status'], $menu['message'], $menu['status'] ? new MenuResource($menu['data']) : [], $menu['status'] ? 200 : 400);
    }

    public function destroy(int $id)
    {
        $this->menuInterface->delete($id);

        return $this->jsonResponse(true, 'Menu deleted successfully.');
    }

    public function reorder(ReorderMenuRequest $request)
    {
        $this->menuInterface->reorder($request->validated()['items']);

        return $this->jsonResponse(true, 'Menu order updated successfully.', MenuResource::collection($this->menuInterface->all()));
    }
}
