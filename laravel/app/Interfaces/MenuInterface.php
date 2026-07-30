<?php

namespace App\Interfaces;

use App\Models\Menu;
use Illuminate\Database\Eloquent\Collection;

interface MenuInterface
{
    public function all(): Collection;

    public function find(int $id): ?Menu;

    public function create(array $data): array;

    public function update(int $id, array $data): array;

    public function delete(int $id): bool;

    public function reorder(array $items): void;
}
