<?php

namespace Tests\Feature\API\V1;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

abstract class ApiTestCase extends TestCase
{
    use RefreshDatabase;

    protected function createPermission(string $slug): Permission
    {
        return Permission::firstOrCreate(
            ['slug' => $slug],
            ['name' => str($slug)->replace('.', ' ')->title()]
        );
    }

    protected function createRole(
        string $name = 'Test Role',
        string $slug = 'test-role',
        array $permissionSlugs = []
    ): Role {
        $role = Role::factory()->create([
            'name' => $name,
            'slug' => $slug,
        ]);

        if ($permissionSlugs) {
            $permissions = collect($permissionSlugs)
                ->map(fn (string $permissionSlug) =>
                    $this->createPermission($permissionSlug)
                );

            $role->permissions()->sync(
                $permissions->pluck('id')->all()
            );
        }

        return $role;
    }

    protected function createUserWithPermissions(
        array $permissionSlugs = [],
        array $attributes = []
    ): User {
        $role = $this->createRole(
            permissionSlugs: $permissionSlugs
        );

        return User::factory()->create(
            array_merge(
                [
                    'role_id' => $role->id,
                ],
                $attributes
            )
        );
    }

    protected function actingAsUser(
        array $permissionSlugs = [],
        array $attributes = []
    ): User {
        $user = $this->createUserWithPermissions(
            $permissionSlugs,
            $attributes
        );

        $this->actingAs($user, 'sanctum');

        return $user;
    }

    protected function assertPermissionDenied($response): void
    {
        $response
            ->assertStatus(403)
            ->assertJson([
                'status' => false,
                'message' => 'You do not have permission to perform this action.',
                'data' => null,
            ]);
    }
}
