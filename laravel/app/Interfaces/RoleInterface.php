<?php

namespace App\Interfaces;

use App\Models\Role;
use Illuminate\Pagination\LengthAwarePaginator;

interface RoleInterface
{
    public function all(array $filters = []): LengthAwarePaginator;

    public function find(int $id): ?Role;

    public function create(array $data): Role;

    public function update(int $id, array $data): Role;

    public function delete(int $id): bool;

    public function assignPermissions(int $roleId, array $permissionIds): Role;
}
