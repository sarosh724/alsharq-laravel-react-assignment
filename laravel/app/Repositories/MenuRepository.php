<?php

namespace App\Repositories;

use App\Interfaces\MenuInterface;
use App\Models\Menu;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class MenuRepository implements MenuInterface
{
    public function __construct(protected Menu $model) {}

    /**
     * Returns top-level menus with nested children, ordered.
     */
    public function all(): Collection
    {
        return $this->model->whereNull('parent_id')
            ->with('children')
            ->orderBy('order')
            ->get();
    }

    public function find(int $id): ?Menu
    {
        return $this->model->with('children')->find($id);
    }

    public function create(array $data): array
    {
        $response['status'] = false;
        $response['data'] = [];
        try {
            DB::beginTransaction();
            $data['slug'] = $this->uniqueSlug($data['name']);

            $data['order'] = $data['order'] ?? $this->model->where('parent_id', $data['parent_id'] ?? null)->max('order') + 1;
            DB::commit();
            $response['status'] = true;
            $response['data'] = $this->model->create($data);
            $response['message'] = 'menu created successfully';
        } catch (Exception $e) {
            DB::rollBack();
            $response['message'] = 'something went wrong!';
            Log::error('create menu error: ' . $e->getMessage() . $e->getLine());
        }

        return $response;
    }

    /**
     * Generate a unique slug, appending -1, -2, etc. if it already exists.
     * $ignoreId excludes the current record when updating.
     */
    protected function uniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $slug = Str::slug($name);
        $original = $slug;
        $count = 1;

        while ($this->model->where('slug', $slug)->when($ignoreId, fn($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$original}-{$count}";
            $count++;
        }

        return $slug;
    }

    public function update(int $id, array $data): array
    {
        $response = [
            'status' => false,
            'data' => [],
            'message' => '',
        ];

        try {
            DB::beginTransaction();

            $menu = $this->model->findOrFail($id);

            if (! empty($data['name'])) {
                $data['slug'] = $this->uniqueSlug($data['name'], $id);
            }

            $menu->update($data);

            DB::commit();

            $response['status'] = true;
            $response['data'] = $menu->fresh('children');
            $response['message'] = 'Menu updated successfully.';
        } catch (Exception $e) {
            DB::rollBack();
            $response['message'] = 'Something went wrong.';
            Log::error('Update menu error: ' . $e->getMessage() . ' on line ' . $e->getLine());
        }

        return $response;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->model->destroy($id);
    }

    /**
     * Bulk update order/parent for drag-and-drop reordering.
     * Expects: [['id' => 1, 'parent_id' => null, 'order' => 0], ...]
     */
    public function reorder(array $items): void
    {
        foreach ($items as $item) {
            $this->model->where('id', $item['id'])->update([
                'parent_id' => $item['parent_id'] ?? null,
                'order' => $item['order'],
            ]);
        }
    }
}
