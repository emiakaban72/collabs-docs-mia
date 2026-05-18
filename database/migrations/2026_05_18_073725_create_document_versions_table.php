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
        Schema::create('document_versions', function (Blueprint $table) {
            $table->id();
            // Relasi ke dokumen asli (kalau dokumen dihapus, riwayatnya ikut terhapus)
            $table->foreignId('document_id')->constrained()->onDelete('cascade');
            // Relasi ke user yang menyimpan versi ini
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            // Isi/salinan teks dokumen pada saat itu
            $table->longText('content');
            // Nama opsional untuk versi ini (misal: "Revisi Sebelum Sidang")
            $table->string('version_name')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('document_versions');
    }
};
