<?php
use App\Http\Controllers\ArticleController;
use Illuminate\Support\Facades\Route;


Route::get('/articles', [ArticleController::class, 'index']);
Route::post('/articles', [ArticleController::class, 'store']);

Route::put('/articles/{article}', [ArticleController::class, 'update']);
Route::get('/articles/latest', [ArticleController::class, 'latest']);
