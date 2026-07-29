<?php

namespace App\Providers;

use App\Services\CustomSanctumGuard;
use Illuminate\Auth\AuthManager;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
       
    }
}
