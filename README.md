# 🍃 Creative Writing Collab
**A Real-time Collaborative Document Editor**

Proyek ini dibangun untuk memenuhi tugas perkuliahan. Aplikasi ini adalah editor dokumen berbasis *web* yang memungkinkan banyak pengguna (multi-user) untuk mengetik, mengedit, dan berkolaborasi di dalam satu dokumen yang sama secara bersamaan (secara *real-time*).

Aplikasi ini menggunakan perpaduan **Laravel (Backend)**, **React & Inertia.js (Frontend)**, dan ditenagai oleh **Hocuspocus (WebSockets)** serta **Yjs (CRDT)** untuk menangani sinkronisasi *real-time* yang cepat dan bebas konflik.

---

## ✨ Fitur Unggulan

1. **📝 Collaborative Document Editor:**
   - Antarmuka editor profesional yang menyerupai selembar kertas (*A4, Letter, Legal*).
   - Fitur *Rich-text formatting* (Bold, Italic, Text Align, Font Size, Color).
   - Ekspor dokumen ke **PDF** dan **Microsoft Word**.

2. **⚡ Multi-User Editing (Real-time):**
   - Menulis bersama tanpa *delay* berkat koneksi WebSocket.
   - Menggunakan algoritma **CRDT (Conflict-free Replicated Data Type)**. Sistem akan secara cerdas menggabungkan ketikan dari banyak pengguna secara bersamaan tanpa terjadi kerusakan data (*data collision*).

3. **🖱️ Live Cursor Tracking & Presence:**
   - Melihat kursor rekan tim bergerak secara langsung (*live*) lengkap dengan label nama mereka.
   - Terdapat **Avatar Indikator** di sudut atas layar untuk memantau siapa saja pengguna yang sedang *online* dan membaca dokumen saat ini.

4. **🕒 Version History (Mesin Waktu):**
   - Dokumen otomatis tersimpan (*auto-save*) secara periodik.
   - Pengguna dapat membuat titik simpan manual (memberi nama versi).
   - Dilengkapi fitur **Time Travel (Pemulihan)** untuk mengembalikan dokumen ke riwayat versi sebelumnya dengan aman.

5. **🔗 Sistem Berbagi Akses (Sharing):**
   - Dokumen bersifat *Private* (terkunci) secara bawaan.
   - Pemilik dapat mengaktifkan *toggle* "Akses Umum" untuk membagikan *link* dokumen.
   - Dokumen yang dibagikan akan otomatis muncul di *Dashboard* pengguna yang diundang.

---

## 🛠️ Teknologi yang Digunakan

*   **Backend:** Laravel 13, PHP 8.3+
*   **Frontend:** React 18, Tailwind CSS, Inertia.js
*   **Database:** MySQL
*   **Real-time Engine:** Hocuspocus (WebSockets Node.js)
*   **Editor & CRDT:** Tiptap, Yjs

---

## 🚀 Panduan Instalasi (Untuk Dosen)

Untuk menjalankan aplikasi ini di komputer lokal, pastikan **PHP**, **Composer**, dan **Node.js (NPM)** sudah terinstal. Ikuti langkah-langkah berikut:

### 1. Kloning dan Persiapan Backend (Laravel)
Buka terminal/CMD, lalu jalankan perintah berikut secara berurutan:

```bash
# Salin konfigurasi environment
cp .env.example .env

# Install dependensi PHP
composer install

# Generate Application Key
php artisan key:generate

# Lakukan migrasi database (Otomatis membuat tabel)
php artisan migrate