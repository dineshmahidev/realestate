<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\EnquiryController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\TodoController;
use Illuminate\Support\Facades\Route;

Route::apiResource('todos', TodoController::class)->only(['index', 'store', 'update', 'destroy']);

Route::get('projects', [ProjectController::class, 'index']);
Route::get('projects/{project}', [ProjectController::class, 'show']);
Route::post('enquiries', [EnquiryController::class, 'store']);

Route::post('admin/login', [AdminController::class, 'login']);
Route::post('admin/projects', [AdminController::class, 'storeProject']);
Route::post('admin/projects/{project}', [AdminController::class, 'updateProject']);
Route::delete('admin/projects/{project}', [AdminController::class, 'destroyProject']);
Route::get('admin/enquiries', [AdminController::class, 'enquiries']);
Route::delete('admin/enquiries/{enquiry}', [AdminController::class, 'destroyEnquiry']);
