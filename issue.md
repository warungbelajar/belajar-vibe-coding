# Fitur Login User & Session Management

Dokumen ini berisi panduan tingkat tinggi (*high-level*) untuk mengimplementasikan fitur **Login User** dan **Manajemen Sesi (Session)**. Panduan ini dirancang untuk dieksekusi oleh *junior programmer* atau agen AI.

## 1. Pembaruan Skema Database (Tabel Session)
Buka file definisi skema database (contoh: `src/db/schema.ts`) dan buat tabel baru bernama `session` dengan spesifikasi berikut:
- `id`: tipe integer, sebagai primary key, dan auto-increment.
- `token`: tipe varchar (panjang 255), wajib diisi (not null). Field ini akan menyimpan nilai `UUID` unik sebagai penanda sesi pengguna.
- `user_id`: tipe integer, wajib diisi, yang menjadi **Foreign Key (FK)** merujuk pada tabel `users`.
- `created_at`: tipe timestamp, nilai default adalah waktu saat ini (*current timestamp*).

> **Catatan Implementasi:** Setelah mendefinisikan tabel `session` di schema Drizzle, pastikan untuk menjalankan perintah sinkronisasi/migrasi database (misalnya `drizzle-kit push:mysql` atau `drizzle-kit generate:mysql`) agar tabel tersebut dibuat di database MySQL.

## 2. Struktur Folder dan File
Fitur ini akan diimplementasikan pada file yang sudah ada dari fitur registrasi. Jika belum ada, ikuti format struktur berikut:
- **Routes** (`src/routes/users-route.ts`): Menangani konfigurasi endpoint ElysiaJS.
- **Services** (`src/services/users-service.ts`): Menangani seluruh logika bisnis aplikasi.

## 3. Penulisan Logika Bisnis Login (Services)
Di dalam `src/services/users-service.ts`, buat fungsi baru (misalnya `loginUser`) yang menangani alur login dengan langkah berikut:
1. Menerima data masukan berupa `email` dan `password`.
2. Lakukan pencarian user di tabel `users` berdasarkan `email`.
3. Jika user **tidak ditemukan**, kembalikan respons error.
4. Jika user ditemukan, verifikasi kecocokan teks `password` yang diinput dengan *hashed password* yang ada di database menggunakan utilitas bcrypt (`Bun.password.verify` atau *library* serupa).
5. Jika verifikasi password **gagal** (tidak cocok), kembalikan respons error.
6. Jika login berhasil:
   - Buat sebuah `UUID` baru (contoh menggunakan `crypto.randomUUID()`).
   - Simpan data sesi baru ke tabel `session` (terdiri dari `token` berupa UUID tersebut, dan `user_id` milik user yang berhasil login).
   - Kembalikan token (UUID) tersebut sebagai respons kesuksesan.

## 4. Pembuatan API Endpoint Login (Routes)
Di dalam `src/routes/users-route.ts`, tambahkan sebuah route baru:
- **Metode**: `POST`
- **Path/URL**: `/api/users/login` (atau `/login` jika dipasang di bawah prefix `/api/users`)
- **Tugas**: 
  - Menerima dan memvalidasi `Request Body`. Pastikan strukturnya seperti ini:
    ```json
    {
        "email": "aris@localhost",
        "password": "rahasia"
    }
    ```
  - Memanggil fungsi `loginUser` dari `users-service.ts`.
- **Respons Berhasil (Success)**:
  Jika email dan password benar, kembalikan respons JSON:
  ```json
  {
      "data": "<token-uuid-hasil-generate>"
  }
  ```
- **Respons Gagal (Error)**:
  Jika email tidak ada ATAU password salah (gabungkan pesannya agar lebih aman dari *brute force enumeration*), kembalikan JSON (sebaiknya HTTP Status 400 atau 401):
  ```json
  {
      "error": "email atau password salah"
  }
  ```

---

## Kriteria Penyelesaian (*Acceptance Criteria*)
1. Tabel `session` berhasil terbuat di MySQL dan memiliki relasi foreign key yang benar ke tabel `users`.
2. Endpoint `POST /api/users/login` dapat menerima payload JSON yang ditentukan.
3. Memasukkan kredensial yang salah mengembalikan respons error `{"error":"email atau password salah"}`.
4. Memasukkan kredensial yang benar berhasil menyimpan entri sesi di database, meng-generate UUID baru, dan mengembalikannya dalam properti `data` (contoh: `{"data":"e4b...-..."}`).
