# Panduan Lengkap Pemasangan KosCare di Windows XAMPP

Aplikasi **KosCare** (Sistem Pelaporan dan Pemantauan Kerusakan Fasilitas Kos) dibuat menggunakan arsitektur **PHP Native murni (PDO), MySQL/MariaDB, HTML5, CSS3 Lilac Soft & Pure White, dan JavaScript Vanilla**.

Desain antarmuka menggunakan palet modern **Lilac Soft & White** (`#8b5cf6` soft lilac, `#7c3aed`, `#faf8ff` latar lembut, dan kartu putih murni `#ffffff`) untuk memberikan kenyamanan visual dan nuansa profesional berstandar SaaS.

---

## 1. Persyaratan Sistem Lokal
* **Sistem Operasi**: Windows 10 / 11
* **Paket Server**: XAMPP for Windows (PHP 7.4, 8.0, 8.1, atau 8.2+)
* **Service Aktif**: Apache dan MySQL
* **Browser**: Google Chrome, Edge, atau Mozilla Firefox

---

## 2. Langkah-Langkah Pemasangan ke XAMPP

### Langkah A: Salin Berkas Aplikasi
1. Buka folder instalasi XAMPP di komputer Anda, biasanya di:
   `C:\xampp\htdocs\`
2. Buat folder baru bernama `koscare` sehingga jalurnya menjadi:
   `C:\xampp\htdocs\koscare\`
3. Ekstrak seluruh isi file dari paket `koscare_xampp_package.zip` ke dalam folder tersebut.
   Pastikan file `index.php` berada tepat di `C:\xampp\htdocs\koscare\index.php`.

### Langkah B: Impor Database MySQL
1. Buka aplikasi **XAMPP Control Panel** di Windows.
2. Klik tombol **Start** pada modul **Apache** dan **MySQL** sampai indikator berwarna hijau.
3. Buka browser dan buka: `http://localhost/phpmyadmin`
4. Buat database baru dengan nama `koscare`.
5. Klik tab **Import** (Impor), lalu pilih file `koscare.sql` di dalam folder `database/koscare.sql`.
6. Klik tombol **Go** / **Kirim** di bagian bawah. Seluruh 12 tabel dan data awal akan otomatis dibuat.

### Langkah C: Konfigurasi Database (Jika Diperlukan)
Berkas konfigurasi database ada di `config/database.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', ''); // Password root bawaan XAMPP kosong
define('DB_NAME', 'koscare');
define('DB_PORT', '3306');
```

---

## 3. Akun Pengujian Default (Sandi Mudah & Fleksibel)

| Peran (Role) | Nama Lengkap | Email | Kata Sandi | Kamar / Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| **Pengelola** | Ibu Vania Raissa | `vaniaraissa0@gmail.com` | `1sampai11` *atau* `123456` | Akses Admin Kos Penuh |
| **Penghuni** | Nola Putri Utami | `nola@koscare.id` | `123456` *atau* `password123` | Kamar 204 |
| **Penghuni** | Dimas Arya Pratama | `dimas@koscare.id` | `123456` | Kamar 102 |
| **Penghuni** | Siti Rahmawati | `siti@koscare.id` | `123456` | Kamar 301 |
| **Teknisi** | Pak Joko Siswanto | `joko@koscare.id` | `123456` | Spesialis Listrik, AC & Elektronika |
| **Teknisi** | Pak Agus Santoso | `agus@koscare.id` | `123456` | Spesialis Plumbing & Sanitasi |

---

## 4. Solusi Jika Kata Sandi Salah atau Ingin Menggunakan Password Buatan Sendiri

Jika Anda sebelumnya pernah membuat/mengubah password di phpMyAdmin atau ingin menetapkan password kustom sendiri:
1. Buka URL alat pemulihan otomatis di browser Anda:
   **`http://localhost/koscare/reset-password.php`**
2. Anda memiliki dua pilihan:
   - **Opsi 1 (1-Klik):** Klik tombol *"Terapkan Reset Semua Kata Sandi Mudah ke MySQL"* agar semua akun langsung disetel ke password sederhana (`1sampai11` / `123456`).
   - **Opsi 2 (Kustom):** Pilih akun email Anda, ketikkan password yang sudah Anda buat sebelumnya, lalu klik *"Simpan Kata Sandi ke MySQL Sekarang"*. Sistem PHP Native akan langsung meng-hash dan mengupdate database MySQL Anda secara otomatis!

---

## 5. Cara Menjalankan Aplikasi
Buka peramban Google Chrome dan akses alamat:
```
http://localhost/koscare/
```
