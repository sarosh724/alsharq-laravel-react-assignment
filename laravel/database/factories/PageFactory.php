<?php

namespace Database\Factories;

use App\Models\Menu;
use App\Models\Page;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class PageFactory extends Factory
{
    public function definition(): array
    {
        $title = $this->faker->unique()->sentence(4);

        return [
            'menu_id' => Menu::factory(),
            'title' => $title,
            'slug' => Str::slug($title) . '-' . Str::random(6),
            'body' => $this->faker->paragraphs(3, true),
            'cover_image' => null,
            'status' => Page::STATUS_PUBLISHED,
            'publish_date' => now()->subDay(),
            'is_live' => true,
            'created_by' => User::factory(),
            'updated_by' => User::factory(),
        ];
    }

    public function draft(): static
    {
        return $this->state(fn() => ['status' => Page::STATUS_DRAFT, 'publish_date' => null, 'is_live' => false]);
    }

    public function scheduled(): static
    {
        return $this->state(fn() => [
            'status' => Page::STATUS_PUBLISHED,
            'publish_date' => now()->addWeek(),
            'is_live' => false,
        ]);
    }
}
