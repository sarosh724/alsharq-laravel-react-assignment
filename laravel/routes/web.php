<?php

use Illuminate\Support\Facades\Route;

Route::fallback(function () {
    return abort(404, 'Page Not Found. If error persists, contact Al Sharq Tech.');
});
