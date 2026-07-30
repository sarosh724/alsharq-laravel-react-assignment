<?php

namespace Database\Seeders;

use App\Models\Menu;
use App\Models\Page;
use App\Models\User;
use Illuminate\Database\Seeder;

class PageSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::where('email', 'admin@example.com')->first();
        $menu = Menu::where('slug', 'about')->first();

        Page::factory()->create([
            'menu_id' => $menu?->id,
            'title' => 'Welcome to our CMS',
            'created_by' => $admin?->id,
            'updated_by' => $admin?->id,
        ]);

        Page::factory()->draft()->create([
            'menu_id' => $menu?->id,
            'created_by' => $admin?->id,
            'updated_by' => $admin?->id,
        ]);

        Page::factory()->scheduled()->create([
            'menu_id' => $menu?->id,
            'created_by' => $admin?->id,
            'updated_by' => $admin?->id,
        ]);
    }
}
