<?php

use App\Http\Controllers\FareTransactionController;
use App\Http\Controllers\JeepneyController;
use App\Http\Controllers\PassengerCardController;
use App\Http\Controllers\RouteController;
use App\Http\Controllers\RouteStageController;
use Illuminate\Support\Facades\Route;

Route::apiResource('routes', RouteController::class);
Route::apiResource('route-stages', RouteStageController::class);
Route::apiResource('jeepneys', JeepneyController::class);
Route::apiResource('passenger-cards', PassengerCardController::class);
Route::apiResource('fare-transactions', FareTransactionController::class);
