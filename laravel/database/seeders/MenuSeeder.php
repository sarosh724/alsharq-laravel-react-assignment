<?php

namespace Database\Seeders;

use App\Models\Menu;
use Illuminate\Database\Seeder;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        $about = Menu::updateOrCreate(['slug' => 'about'], ['name' => 'About', 'order' => 0]);
        Menu::updateOrCreate(['slug' => 'our-team'], ['name' => 'Our Team', 'parent_id' => $about->id, 'order' => 0]);

        Menu::updateOrCreate(['slug' => 'services'], ['name' => 'Services', 'order' => 1]);
        Menu::updateOrCreate(['slug' => 'contact'], ['name' => 'Contact', 'order' => 2]);
    }
}
