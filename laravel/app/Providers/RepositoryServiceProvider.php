<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class RepositoryServiceProvider extends ServiceProvider
{
    public function register()
    {
        $this->app->bind(
            'App\Interfaces\AuthInterface',
            'App\Repositories\AuthRepository'
        );
        $this->app->bind(
            'App\Interfaces\UserInterface',
            'App\Repositories\UserRepository'
        );
        $this->app->bind(
            'App\Interfaces\RoleInterface',
            'App\Repositories\RoleRepository'
        );
        $this->app->bind(
            'App\Interfaces\PermissionInterface',
            'App\Repositories\PermissionRepository'
        );
        $this->app->bind(
            'App\Interfaces\MenuInterface',
            'App\Repositories\MenuRepository'
        );
        $this->app->bind(
            'App\Interfaces\PageInterface',
            'App\Repositories\PageRepository'
        );
    }
}
