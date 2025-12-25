<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    // Allows these fields to be filled via the API [cite: 34]
    protected $fillable = [
        'title', 
        'original_content', 
        'updated_content', 
        'sources', 
        'status'
    ];

    // Automatically handles JSON conversion for Phase 2 [cite: 45]
    protected $casts = [
        'sources' => 'array',
    ];
}