<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('articles', function (Blueprint $table) {
           $table->id();
        $table->string('title');
        $table->text('original_content');
        // These MUST have ->nullable() because the scraper doesn't send them yet
        $table->text('updated_content')->nullable(); 
        $table->json('sources')->nullable();         
        $table->string('status')->default('original');
        $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};
