<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\DocumentVersion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DocumentController extends Controller
{
    public function show($id)
    {
        $document = Document::find($id);

        if (!$document) {
            $document = Document::create([
                'id' => $id,
                'title' => 'Dokumen Baru',
                'content' => '',
                'user_id' => Auth::id()
            ]);
        } else {
            $isOwner = $document->user_id === Auth::id();

            
            if (!$isOwner) {
                
                $isSharedUser = $document->sharedUsers->contains(Auth::id());

                
                if (!$isSharedUser && !$document->is_public) {
                    return redirect()->route('dashboard')->with('error', 'Anda tidak memiliki akses ke dokumen ini.');
                }

                
                if (!$isSharedUser && $document->is_public) {
                    $document->sharedUsers()->attach(Auth::id());
                    // Load ulang data agar user yang baru ditambahkan ini langsung terdeteksi
                    $document->load('sharedUsers'); 
                }
            }
        }

        
        $versionUsers = DocumentVersion::where('document_id', $document->id)
            ->with('user:id,name')
            ->get()
            ->pluck('user');

        
        $collaborators = collect($document->sharedUsers ?? [])
            ->concat($versionUsers)
            ->push(Auth::user()) // Pastikan user yang sedang melihat ini masuk ke daftar
            ->filter() // Cegah data kosong
            ->unique('id') // Cegah ada nama yang sama (ganda)
            ->map(function($user) {
                return [
                    'id' => $user->id, 
                    'name' => $user->name
                ];
            })
            ->values();

        return Inertia::render('Editor/Index', [
            'document' => $document,
            'collaborators' => $collaborators // Kirim daftar bersih ini ke React
        ]);
    }
    
    public function update(Request $request, $id)
    {
        $document = Document::findOrFail($id);
        $isOwner = $document->user_id === Auth::id();

        if (!$isOwner && !$document->is_public) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }
        
        $document->update($request->only(['title', 'content']));

        return response()->json(['message' => 'Berhasil disimpan!']);
    }

    public function togglePublic(Request $request, $id)
    {
        $document = Document::findOrFail($id);

        if ($document->user_id !== Auth::id()) {
            return response()->json(['message' => 'Hanya pemilik yang bisa mengubah pengaturan ini.'], 403);
        }

        $document->update([
            'is_public' => $request->is_public
        ]);

        return response()->json(['message' => 'Akses link berhasil diperbarui!']);
    }

    public function destroy($id)
    {
        $document = Document::findOrFail($id);

        if ($document->user_id === Auth::id()) {
            // 1. Jika dia Pemilik Asli -> Hapus dokumen sepenuhnya dari database
            $document->delete();
        } else if ($document->sharedUsers->contains(Auth::id())) {
            // 2. Jika dia cuma Teman Undangan -> Hapus aksesnya saja (hilangkan dari Dashboard-nya)
            $document->sharedUsers()->detach(Auth::id());
        } else {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return redirect()->route('dashboard');
    }

    
    
    public function saveVersion(Request $request, $id)
    {
        $document = Document::findOrFail($id);

        DocumentVersion::create([
            'document_id' => $document->id,
            'user_id' => Auth::id(),
            'content' => $request->input('content', ''), 
            'version_name' => $request->input('version_name', 'Versi Tersimpan'),
        ]);

        return response()->json(['message' => 'Versi berhasil disimpan!']);
    }

    public function getVersions($id)
    {
        $document = Document::findOrFail($id);
        $versions = $document->versions()->with('user:id,name')->get();
        return response()->json($versions);
    }

    public function restoreVersion($id, $versionId)
    {
        $document = Document::findOrFail($id);
        $version = DocumentVersion::findOrFail($versionId);

        $document->update([
            'content' => $version->content
        ]);

        return response()->json([
            'message' => 'Berhasil direstore!',
            'content' => $version->content
        ]);
    }
}