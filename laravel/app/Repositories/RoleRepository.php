<?php

namespace App\Repositories;

use App\Interfaces\RoleInterface;
use App\Models\Role;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class RoleRepository implements RoleInterface
{
    public function __construct(protected Role $model) {}

    public function all(array $filters = []): LengthAwarePaginator
    {
        return $this->model->query()
            ->with('permissions')
            ->when($filters['search'] ?? null, fn($q, $search) => $q->where('name', 'like', "%{$search}%"))
            ->latest()
            ->paginate($filters['per_page'] ?? 15);
    }

    public function find(int $id): ?Role
    {
        return $this->model->with('permissions')->find($id);
    }

    public function create(array $data): Role
    {
        $data['slug'] = Str::slug($data['name']);

        return $this->model->create($data);
    }

    public function update(int $id, array $data): Role
    {
        $role = $this->model->findOrFail($id);

        if (! empty($data['name'])) {
            $data['slug'] = Str::slug($data['name']);
        }

        $role->update($data);

        return $role->fresh('permissions');
    }

    public function delete(int $id): bool
    {
        return (bool) $this->model->destroy($id);
    }

    public function assignPermissions(int $roleId, array $permissionIds): Role
    {
        $role = $this->model->findOrFail($roleId);
        $role->permissions()->sync($permissionIds);

        return $role->fresh('permissions');
    }
}
