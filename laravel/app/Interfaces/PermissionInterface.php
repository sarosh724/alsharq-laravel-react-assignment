<?php

namespace App\Interfaces;

use App\Models\Permission;
use Illuminate\Pagination\LengthAwarePaginator;

interface PermissionInterface
{
    public function all(array $filters = []): LengthAwarePaginator;

    public function find(int $id): ?Permission;

    public function create(array $data): Permission;

    public function update(int $id, array $data): Permission;

    public function delete(int $id): bool;
}
