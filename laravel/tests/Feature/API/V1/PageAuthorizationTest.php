<?php

namespace Tests\Feature\API\V1;

use App\Models\Page;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;

class PageAuthorizationTest extends ApiTestCase
{
    public function test_moderator_cannot_delete_a_page_without_delete_permission(): void
    {
        // Create the permissions the Moderator is allowed to have.
        $pagesList = Permission::factory()->create([
            'name' => 'List Pages',
            'slug' => 'pages.list',
        ]);

        // Moderator does NOT receive pages.delete.
        $moderatorRole = Role::factory()->create([
            'name' => 'Moderator',
            'slug' => 'moderator',
        ]);

        $moderatorRole->permissions()->attach($pagesList);

        $moderator = User::factory()->create([
            'role_id' => $moderatorRole->id,
        ]);

        // Create a page.
        $page = Page::factory()->create();

        // Authenticate as Moderator.
        $this->actingAs($moderator, 'sanctum');

        // Attempt to delete the page.
        $response = $this->deleteJson(
            "/api/v1/pages/{$page->id}"
        );

        // CheckPermission middleware should reject the request.
        $response
            ->assertStatus(403)
            ->assertJson([
                'status' => false,
                'message' => 'You do not have permission to perform this action.',
                'data' => null,
            ]);

        // Make sure the page was NOT deleted.
        $this->assertDatabaseHas('pages', [
            'id' => $page->id,
        ]);
    }

    public function test_user_with_pages_delete_permission_can_delete_a_page(): void
    {
        $pagesDelete = Permission::factory()->create([
            'name' => 'Delete Pages',
            'slug' => 'pages.delete',
        ]);

        $adminRole = Role::factory()->create([
            'name' => 'Administrator',
            'slug' => 'admin',
        ]);

        $adminRole->permissions()->attach($pagesDelete);

        $admin = User::factory()->create([
            'role_id' => $adminRole->id,
        ]);

        $page = Page::factory()->create();

        $this->actingAs($admin, 'sanctum');

        $response = $this->deleteJson(
            "/api/v1/pages/{$page->id}"
        );

        $response->assertOk();

        $this->assertSoftDeleted('pages', [
            'id' => $page->id,
        ]);
    }

    public function test_unauthenticated_user_cannot_delete_a_page(): void
    {
        $page = Page::factory()->create();

        $response = $this->deleteJson(
            "/api/v1/pages/{$page->id}"
        );

        $response->assertUnauthorized();

        $this->assertDatabaseHas('pages', [
            'id' => $page->id,
        ]);
    }
}
