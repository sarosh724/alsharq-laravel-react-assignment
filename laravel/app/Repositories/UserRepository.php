<?php

namespace App\Repositories;

use App\Interfaces\UserInterface;
use App\Models\User;
use Illuminate\Pagination\LengthAwarePaginator;

class UserRepository implements UserInterface
{
    public function __construct(protected User $model) {}

    public function all(array $filters = []): LengthAwarePaginator
    {
        return $this->model->query()
            ->with('role')
            ->when($filters['search'] ?? null, fn($q, $search) => $q->where(fn($q) => $q
                ->where('name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%")))
            ->when($filters['role_id'] ?? null, fn($q, $roleId) => $q->where('role_id', $roleId))
            ->latest()
            ->paginate($filters['per_page'] ?? 15);
    }

    public function find(int $id): ?User
    {
        return $this->model->with('role')->find($id);
    }

    public function create(array $data): User
    {
        $data['password'] = bcrypt($data['password']);

        return $this->model->create($data);
    }

    public function update(int $id, array $data): User
    {
        $user = $this->model->findOrFail($id);

        if (! empty($data['password'])) {
            $data['password'] = bcrypt($data['password']);
        } else {
            unset($data['password']);
        }

        $user->update($data);

        return $user->fresh('role');
    }

    public function delete(int $id): bool
    {
        return (bool) $this->model->destroy($id);
    }
}
