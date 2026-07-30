<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            ['name' => 'List Pages', 'slug' => 'pages.list'],
            ['name' => 'Create Pages', 'slug' => 'pages.create'],
            ['name' => 'Edit Pages', 'slug' => 'pages.edit'],
            ['name' => 'Delete Pages', 'slug' => 'pages.delete'],
            ['name' => 'List Roles', 'slug' => 'roles.list'],
            ['name' => 'Create Roles', 'slug' => 'roles.create'],
            ['name' => 'Edit Roles', 'slug' => 'roles.edit'],
            ['name' => 'Delete Roles', 'slug' => 'roles.delete'],
            ['name' => 'List Privileges', 'slug' => 'permissions.list'],
            ['name' => 'Create Privileges', 'slug' => 'permissions.create'],
            ['name' => 'Edit Privileges', 'slug' => 'permissions.edit'],
            ['name' => 'Delete Privileges', 'slug' => 'permissions.delete'],
            ['name' => 'List Users', 'slug' => 'users.list'],
            ['name' => 'Create Users', 'slug' => 'users.create'],
            ['name' => 'Edit Users', 'slug' => 'users.edit'],
            ['name' => 'Delete Users', 'slug' => 'users.delete'],
        ];

        foreach ($permissions as $permission) {
            Permission::updateOrCreate(['slug' => $permission['slug']], $permission);
        }
    }
}
