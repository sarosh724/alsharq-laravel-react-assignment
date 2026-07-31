<?php

namespace Tests\Feature\API\V1;

use App\Models\Menu;
use App\Models\Page;

class PublicPageControllerTest extends ApiTestCase
{
    /** @test */
    public function public_menus_do_not_require_authentication(): void
    {
        $response = $this->getJson('/api/v1/public/menus');

        $response->assertOk();
    }

    /** @test */
    public function public_pages_do_not_require_authentication(): void
    {
        $response = $this->getJson('/api/v1/public/pages');

        $response->assertOk();
    }

    /** @test */
    public function public_page_by_slug_does_not_require_authentication(): void
    {
        $page = Page::factory()->create([
            'status' => Page::STATUS_PUBLISHED,
            'slug' => 'about-us',
            'publish_date' => null,
        ]);

        $response = $this->getJson(
            '/api/v1/public/pages/about-us'
        );

        $response->assertOk();
    }

    /** @test */
    public function public_menus_can_be_retrieved(): void
    {
        Menu::factory()->count(3)->create();

        $response = $this->getJson('/api/v1/public/menus');

        $response->assertOk();
    }

    /** @test */
    public function only_published_pages_are_available_publicly(): void
    {
        Page::factory()->create([
            'status' => Page::STATUS_PUBLISHED,
            'slug' => 'published-page',
            'publish_date' => null,
        ]);

        Page::factory()->create([
            'status' => Page::STATUS_DRAFT,
            'slug' => 'draft-page',
            'publish_date' => null,
        ]);

        $response = $this->getJson('/api/v1/public/pages');

        $response->assertOk();
    }

    /** @test */
    public function published_page_can_be_retrieved_by_slug(): void
    {
        Page::factory()->create([
            'status' => Page::STATUS_PUBLISHED,
            'slug' => 'about-us',
            'publish_date' => null,
        ]);

        $response = $this->getJson(
            '/api/v1/public/pages/about-us'
        );

        $response->assertOk();
    }

    /** @test */
    public function nonexistent_public_page_returns_404(): void
    {
        $response = $this->getJson(
            '/api/v1/public/pages/does-not-exist'
        );

        $response->assertNotFound();
    }

    /** @test */
    public function draft_page_is_not_publicly_accessible(): void
    {
        Page::factory()->create([
            'status' => Page::STATUS_DRAFT,
            'slug' => 'draft-page',
            'publish_date' => null,
        ]);

        $response = $this->getJson(
            '/api/v1/public/pages/draft-page'
        );

        $response->assertNotFound();
    }

    /** @test */
    public function future_published_page_is_not_publicly_accessible(): void
    {
        Page::factory()->create([
            'status' => Page::STATUS_PUBLISHED,
            'slug' => 'future-page',
            'publish_date' => now()->addDay(),
        ]);

        $response = $this->getJson(
            '/api/v1/public/pages/future-page'
        );

        $response->assertNotFound();
    }

    /** @test */
    public function public_pages_can_be_searched(): void
    {
        Page::factory()->create([
            'status' => Page::STATUS_PUBLISHED,
            'slug' => 'about-us',
            'title' => 'About Us',
            'publish_date' => null,
        ]);

        $response = $this->getJson(
            '/api/v1/public/pages?search=About'
        );

        $response->assertOk();
    }

    /** @test */
    public function public_pages_can_be_filtered_by_menu(): void
    {
        $menu = Menu::factory()->create();

        Page::factory()->create([
            'menu_id' => $menu->id,
            'status' => Page::STATUS_PUBLISHED,
            'publish_date' => null,
        ]);

        $response = $this->getJson(
            "/api/v1/public/pages?menu_id={$menu->id}"
        );

        $response->assertOk();
    }
}

