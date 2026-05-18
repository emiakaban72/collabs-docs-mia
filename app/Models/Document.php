<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    use HasFactory;

    protected $fillable = ['id', 'title', 'content', 'user_id', 'is_public']; 

    // Relasi ke Pemilik (Owner)
    public function owner()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    // Relasi ke User yang mendapatkan akses Share
    public function sharedUsers()
    {
        return $this->belongsToMany(User::class, 'document_user');
    }

    public function versions()
    {
        return $this->hasMany(DocumentVersion::class)->orderBy('created_at', 'desc');
    }
}