<?php

use App\Http\Controllers\ParseController;
use App\Http\Controllers\PdfController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:40,1')->group(function () {
    Route::post('/parse', [ParseController::class, 'store']);
    Route::post('/preview', [PdfController::class, 'preview']);
    Route::post('/generate', [PdfController::class, 'generate']);
});