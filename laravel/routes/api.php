<?php

use App\Http\Controllers\API\V1\AuthController;
use App\Http\Controllers\API\V1\MenuController;
use App\Http\Controllers\API\V1\PageController;
use App\Http\Controllers\API\V1\PermissionController;
use App\Http\Controllers\API\V1\PublicPageController;
use App\Http\Controllers\API\V1\RoleController;
use App\Http\Controllers\API\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->name('login');

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('logout', [AuthController::class, 'logout']);
        Route::get('profile', [AuthController::class, 'profile']);

        // Users
        Route::get('users', [UserController::class, 'index'])->middleware('permission:users.list');
        Route::get('users/{id}', [UserController::class, 'show'])->middleware('permission:users.list');
        Route::post('users', [UserController::class, 'store'])->middleware('permission:users.create');
        Route::put('users/{id}', [UserController::class, 'update'])->middleware('permission:users.edit');
        Route::delete('users/{id}', [UserController::class, 'destroy'])->middleware('permission:users.delete');

        // Roles
        Route::get('roles', [RoleController::class, 'index'])->middleware('permission:roles.list');
        Route::get('roles/{id}', [RoleController::class, 'show'])->middleware('permission:roles.list');
        Route::post('roles', [RoleController::class, 'store'])->middleware('permission:roles.create');
        Route::put('roles/{id}', [RoleController::class, 'update'])->middleware('permission:roles.edit');
        Route::delete('roles/{id}', [RoleController::class, 'destroy'])->middleware('permission:roles.delete');
        Route::post('roles/{id}/permissions', [RoleController::class, 'assignPermissions'])->middleware('permission:roles.edit');

        // Permissions
        Route::get('permissions', [PermissionController::class, 'index'])->middleware('permission:permissions.list');
        Route::get('permissions/{id}', [PermissionController::class, 'show'])->middleware('permission:permissions.list');
        Route::post('permissions', [PermissionController::class, 'store'])->middleware('permission:permissions.create');
        Route::put('permissions/{id}', [PermissionController::class, 'update'])->middleware('permission:permissions.edit');
        Route::delete('permissions/{id}', [PermissionController::class, 'destroy'])->middleware('permission:permissions.delete');

        // Menus
        Route::get('menus', [MenuController::class, 'index'])->middleware('permission:pages.list');
        Route::get('menus/{id}', [MenuController::class, 'show'])->middleware('permission:pages.list');
        Route::post('menus', [MenuController::class, 'store'])->middleware('permission:pages.create');
        Route::put('menus/{id}', [MenuController::class, 'update'])->middleware('permission:pages.edit');
        Route::delete('menus/{id}', [MenuController::class, 'destroy'])->middleware('permission:pages.delete');
        Route::post('menus/reorder', [MenuController::class, 'reorder'])->middleware('permission:pages.edit');

        // Pages
        Route::get('pages', [PageController::class, 'index'])->middleware('permission:pages.list');
        Route::get('pages/{id}', [PageController::class, 'show'])->middleware('permission:pages.list');
        Route::post('pages', [PageController::class, 'store'])->middleware('permission:pages.create');
        Route::put('pages/{id}', [PageController::class, 'update'])->middleware('permission:pages.edit'); 
        Route::delete('pages/{id}', [PageController::class, 'destroy'])->middleware('permission:pages.delete');
        Route::post('pages/{id}/restore', [PageController::class, 'restore'])->middleware('permission:pages.delete');
    });

    Route::get('public/menus', [PublicPageController::class, 'menus']);
    Route::get('public/pages', [PublicPageController::class, 'index']);
    Route::get('public/pages/{slug}', [PublicPageController::class, 'show']);
});
