<?php

namespace App\Repositories;

use App\Interfaces\PermissionInterface;
use App\Models\Permission;
use Illuminate\Pagination\LengthAwarePaginator;

class PermissionRepository implements PermissionInterface
{
    public function __construct(protected Permission $model) {}

    public function all(array $filters = []): LengthAwarePaginator
    {
        return $this->model->query()
            ->when($filters['search'] ?? null, fn($q, $search) => $q->where('name', 'like', "%{$search}%"))
            ->latest()
            ->paginate($filters['per_page'] ?? 15);
    }

    public function find(int $id): ?Permission
    {
        return $this->model->find($id);
    }

    public function create(array $data): Permission
    {
        return $this->model->create($data);
    }

    public function update(int $id, array $data): Permission
    {
        $permission = $this->model->findOrFail($id);
        $permission->update($data);

        return $permission;
    }

    public function delete(int $id): bool
    {
        return (bool) $this->model->destroy($id);
    }
}
