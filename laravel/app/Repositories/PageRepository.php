<?php

namespace App\Repositories;

use App\Interfaces\PageInterface;
use App\Models\Page;
use App\Traits\ImageTrait;
use Exception;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class PageRepository implements PageInterface
{
    use ImageTrait;
    public function __construct(protected Page $model) {}

    public function all(array $filters = []): LengthAwarePaginator
    {
        return $this->baseQuery($filters)
            ->with(['menu', 'creator', 'updater'])
            ->when($filters['include_trashed'] ?? false, fn($q) => $q->withTrashed())
            ->latest()
            ->paginate($filters['per_page'] ?? 15);
    }

    public function allPublished(array $filters = []): LengthAwarePaginator
    {
        return $this->baseQuery($filters)
            ->visible()
            ->with('menu')
            ->latest('publish_date')
            ->paginate($filters['per_page'] ?? 15);
    }

    public function find(int $id): ?Page
    {
        return $this->model->withTrashed()->with(['menu', 'creator', 'updater'])->find($id);
    }

    public function findPublished(string $slug): ?Page
    {
        return $this->model->visible()->with('menu')->where('slug', $slug)->first();
    }

    public function create(array $data): Page
    {
        try {
            $data['slug'] = $this->uniqueSlug($data['title']);

            if (isset($data['cover_image'])) {
                    $response = $this->uploadImage($data['cover_image'], 'pages');
                    if ($response['status']) {
                    $data['cover_image'] = $response['path'];
                }
            }

            return $this->model->create($data);
        } catch (Exception $e) {
            Log::error('create page: ' . $e->getMessage() . $e->getLine());
        }
    }

    public function update(int $id, array $data): Page
    {
        $page = $this->model->findOrFail($id);

        if (! empty($data['title'])) {
            $data['slug'] = $this->uniqueSlug($data['title'], $id);
        }

        if (isset($data['cover_image'])) {
            if ($page->cover_image) {
                Storage::disk('public')->delete($page->cover_image);
            }
            $data['cover_image'] = Storage::disk('public')->put('pages', $data['cover_image']);
        }

        $page->update($data);

        return $page->fresh(['menu', 'creator', 'updater']);
    }

    protected function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $slug = Str::slug($title);
        $original = $slug;
        $count = 1;

        while ($this->model->withTrashed()->where('slug', $slug)->when($ignoreId, fn($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$original}-{$count}";
            $count++;
        }

        return $slug;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->model->destroy($id);
    }

    public function restore(int $id): Page
    {
        $page = $this->model->withTrashed()->findOrFail($id);
        $page->restore();

        return $page;
    }

    protected function baseQuery(array $filters)
    {
        return $this->model->query()
            ->when($filters['search'] ?? null, fn($q, $search) => $q->where('title', 'like', "%{$search}%"))
            ->when($filters['menu_id'] ?? null, fn($q, $menuId) => $q->where('menu_id', $menuId))
            ->when($filters['status'] ?? null, fn($q, $status) => $q->where('status', $status));
    }
}
