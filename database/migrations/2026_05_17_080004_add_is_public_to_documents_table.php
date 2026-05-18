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
       Schema::table('documents', function (Blueprint $table) {
           // Defaultnya false (Terkunci / Hanya untuk yang diundang)
           $table->boolean('is_public')->default(false); 
       });
   }

   public function down(): void
   {
       Schema::table('documents', function (Blueprint $table) {
           $table->dropColumn('is_public');
       });
   }
};
