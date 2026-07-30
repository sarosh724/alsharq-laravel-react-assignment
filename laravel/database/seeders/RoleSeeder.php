<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $admin = Role::updateOrCreate(['slug' => 'admin'], ['name' => 'Admin']);
        $admin->permissions()->sync(Permission::pluck('id'));

        $moderator = Role::updateOrCreate(['slug' => 'moderator'], ['name' => 'Moderator']);
        $moderator->permissions()->sync(
            Permission::whereIn('slug', ['pages.list', 'pages.create', 'pages.edit'])->pluck('id')
        );
    }
}
