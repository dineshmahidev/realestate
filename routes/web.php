<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'app');

// Send unknown GET paths to the React SPA.
Route::view('/{any}', 'app')->where('any', '.*');
