<?php

namespace App\Http\Controllers;

use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class ArticleController extends Controller 
{
    public function index() 
    {
        return response()->json(Article::orderBy('id', 'desc')->get(), 200);
    }

    public function store(Request $request) 
    {
        try {
            $article = Article::create([
                'title' => $request->title,
                'original_content' => $request->original_content,
                'status' => $request->status ?? 'original',
            ]);
            return response()->json($article, 201);
        } catch (\Exception $e) {
            // Returns the exact error (e.g., "Table 'articles' not found")
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function update(Request $request, $id) 
    {
        $article = Article::findOrFail($id);
        $article->update($request->only(['updated_content', 'sources', 'status']));
        return response()->json($article, 200);
    }

    public function latest() 
    {
        $article = Article::where('status', 'original')->latest()->first();
        return $article ? response()->json($article) : response()->json(['message' => 'No pending articles'], 404);
    }
}