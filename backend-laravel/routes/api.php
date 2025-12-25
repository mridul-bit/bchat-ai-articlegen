<?php
use App\Http\Controllers\ArticleController;
use Illuminate\Support\Facades\Route;

//Routes for CRUD 
Route::get('/articles', [ArticleController::class, 'index']);
Route::post('/articles', [ArticleController::class, 'store']);

//Routes for Updates 
Route::get('/articles/latest', [ArticleController::class, 'latest']);
Route::put('/articles/{article}', [ArticleController::class, 'update']);