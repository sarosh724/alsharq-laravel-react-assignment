<?php

use App\Http\Controllers\API\V1\AuthController;
use App\Http\Controllers\API\V1\CommonController;
use App\Http\Controllers\API\V1\CustomerInquiryController;
use App\Http\Controllers\API\V1\DataSyncController;
use App\Http\Controllers\API\V1\GroupChallengeController;
use App\Http\Controllers\API\V1\NewWatchRequestController;
use App\Http\Controllers\API\V1\NotificationController;
use App\Http\Controllers\API\V1\PaymentController;
use App\Http\Controllers\API\V1\SuggestionController;
use App\Http\Controllers\API\V1\SubscriptionController;
use App\Http\Controllers\API\V1\TargetController;
use App\Http\Controllers\API\V1\UserController;
use App\Http\Controllers\API\V1\UserGroupController;
use App\Http\Controllers\API\V1\UserWatchController;
use App\Http\Controllers\API\V1\WorkoutController;
use Illuminate\Support\Facades\Route;



// AUTH ROUTES
Route::prefix('v1')->group(
    function () {
        Route::post('/login', [AuthController::class, 'login']);

        Route::middleware(['auth:sanctum'])->group(function () {
            // USER ROUTES
        });
    }
);
