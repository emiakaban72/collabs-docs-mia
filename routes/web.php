<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\DocumentController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
//use App\Models\Document;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    $user = auth()->user();

    // 1. Ambil dokumen yang dibuat oleh user ini
    $myDocuments = $user->documents()->orderBy('updated_at', 'desc')->get();

    // 2. Ambil dokumen milik orang lain yang di-share ke user ini
    $sharedDocuments = $user->sharedDocuments()->orderBy('updated_at', 'desc')->get();

    // Gabungkan keduanya untuk ditampilkan di dashboard
    $allDocuments = $myDocuments->concat($sharedDocuments)->sortByDesc('updated_at')->values();

    return Inertia::render('Dashboard', [
        'documents' => $allDocuments
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});



Route::middleware('auth')->group(function () {
    Route::get('/document', [DocumentController::class, 'show'])->name('document.show');
});



Route::middleware('auth')->group(function () {
    Route::get('/document/{id}', [DocumentController::class, 'show'])->name('document.show');

    
    Route::put('/document/{id}', [DocumentController::class, 'update'])->name('document.update');
    
    Route::put('/document/{id}/public', [DocumentController::class, 'togglePublic'])->name('document.public');
    Route::delete('/document/{id}', [DocumentController::class, 'destroy'])->name('document.destroy');

    
    Route::post('/document/{id}/version', [DocumentController::class, 'saveVersion'])->name('document.version.save');
    Route::get('/document/{id}/versions', [DocumentController::class, 'getVersions'])->name('document.version.list');
    Route::post('/document/{id}/version/{versionId}/restore', [DocumentController::class, 'restoreVersion'])->name('document.version.restore');
});

require __DIR__ . '/auth.php';