<?php

namespace App\Interfaces;

use App\Models\Page;
use Illuminate\Pagination\LengthAwarePaginator;

interface PageInterface
{
    public function all(array $filters = []): LengthAwarePaginator;

    public function allPublished(array $filters = []): LengthAwarePaginator;

    public function find(int $id): ?Page;

    public function findPublished(string $slug): ?Page;

    public function create(array $data): Page;

    public function update(int $id, array $data): Page;

    public function delete(int $id): bool;

    public function restore(int $id): Page;
}
