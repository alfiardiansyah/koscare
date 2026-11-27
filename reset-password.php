<?php
/**
 * KosCare - Alat Pemulihan, Reset & Sinkronisasi Sandi MySQL
 * File: reset-password.php
 * Akses melalui browser: http://localhost/koscare/reset-password.php
 * Dijalankan di lingkungan XAMPP Windows untuk memulihkan atau menyinkronkan kata sandi ke MySQL.
 */

// Konfigurasi koneksi langsung
$host = 'localhost';
$user = 'root';
$pass = '';
$dbname = 'koscare';
$port = '3306';

$message = '';
$message_type = 'info';
$pdo = null;
$db_connected = false;

try {
    // Coba koneksi ke database koscare
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
    $db_connected = true;
} catch (PDOException $e) {
    // Jika database belum ada, coba konek ke root MySQL dan buat database
    try {
        $pdo_root = new PDO("mysql:host=$host;port=$port;charset=utf8mb4", $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
        ]);
        $pdo_root->exec("CREATE DATABASE IF NOT EXISTS `$dbname` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
        
        // Coba konek lagi ke koscare
        $pdo = new PDO("mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4", $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ]);
        $db_connected = true;
        $message = "Database 'koscare' berhasil dibuat otomatis.";
        $message_type = 'success';
    } catch (PDOException $ex) {
        $message = "Gagal terhubung ke MySQL: " . $ex->getMessage() . ". Pastikan service MySQL di XAMPP Control Panel sudah 'Running'.";
        $message_type = 'danger';
    }
}

// Tangani Aksi POST
if ($db_connected && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    // 1. Aksi Reset Semua Sandi ke Sandi Mudah
    if ($action === 'reset_all_simple') {
        try {
            // Hash resmi Bcrypt
            $hash_pengelola = password_hash('1sampai11', PASSWORD_BCRYPT);
            $hash_mudah = password_hash('123456', PASSWORD_BCRYPT);

            // Update pengelola
            $stmt1 = $pdo->prepare("UPDATE users SET password = ?, must_change_password = 0, status_aktif = 1 WHERE role = 'pengelola'");
            $stmt1->execute([$hash_pengelola]);

            // Update penghuni dan teknisi ke 123456
            $stmt2 = $pdo->prepare("UPDATE users SET password = ?, must_change_password = 0, status_aktif = 1 WHERE role IN ('penghuni', 'teknisi')");
            $stmt2->execute([$hash_mudah]);

            $message = "BERHASIL! Semua kata sandi di MySQL telah direset ke sandi mudah: Pengelola = '1sampai11' (atau '123456'), Penghuni & Teknisi = '123456'. Silakan langsung coba login!";
            $message_type = 'success';
        } catch (Exception $e) {
            $message = "Gagal mereset sandi: " . $e->getMessage();
            $message_type = 'danger';
        }
    }

    // 2. Aksi Ubah Sandi Kustom Pengguna Tertentu
    elseif ($action === 'update_custom') {
        $target_email = trim($_POST['email'] ?? '');
        $new_password = $_POST['new_password'] ?? '';

        if (empty($target_email) || empty($new_password)) {
            $message = "Email dan kata sandi baru tidak boleh kosong.";
            $message_type = 'danger';
        } else {
            try {
                // Buat hash Bcrypt resmi PHP Native
                $new_hash = password_hash($new_password, PASSWORD_BCRYPT);
                
                $check = $pdo->prepare("SELECT id, nama_lengkap, role FROM users WHERE email = ? LIMIT 1");
                $check->execute([$target_email]);
                $user_data = $check->fetch();

                if ($user_data) {
                    $upd = $pdo->prepare("UPDATE users SET password = ?, must_change_password = 0, status_aktif = 1 WHERE email = ?");
                    $upd->execute([$new_hash, $target_email]);

                    $message = "BERHASIL! Kata sandi akun {$user_data['nama_lengkap']} ({$target_email}) telah diperbarui menjadi '<strong>" . htmlspecialchars($new_password) . "</strong>' langsung ke MySQL!";
                    $message_type = 'success';
                } else {
                    $message = "Email '$target_email' tidak ditemukan dalam tabel users database koscare.";
                    $message_type = 'danger';
                }
            } catch (Exception $e) {
                $message = "Gagal mengupdate kata sandi: " . $e->getMessage();
                $message_type = 'danger';
            }
        }
    }

    // 3. Aksi Inisialisasi Tabel & Data Awal jika tabel kosong atau hilang
    elseif ($action === 'init_schema') {
        try {
            $sql_file = __DIR__ . '/database/koscare.sql';
            if (file_exists($sql_file)) {
                $sql_content = file_get_contents($sql_file);
                // Eksekusi multi query
                $pdo->exec($sql_content);
                $message = "Database koscare berhasil diinisialisasi ulang dari file database/koscare.sql!";
                $message_type = 'success';
            } else {
                $message = "Berkas database/koscare.sql tidak ditemukan.";
                $message_type = 'danger';
            }
        } catch (Exception $e) {
            $message = "Gagal memuat skema SQL: " . $e->getMessage();
            $message_type = 'danger';
        }
    }
}

// Ambil daftar pengguna yang ada di tabel users
$users = [];
$table_exists = false;
if ($db_connected) {
    try {
        $check_tbl = $pdo->query("SHOW TABLES LIKE 'users'")->fetch();
        if ($check_tbl) {
            $table_exists = true;
            $users = $pdo->query("SELECT id, nama_lengkap, email, role, nomor_kamar, status_aktif, must_change_password, password FROM users ORDER BY id ASC")->fetchAll();
        }
    } catch (Exception $e) {
        $table_exists = false;
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sinkronisasi & Reset Sandi MySQL - KosCare</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
    <style>
        :root {
            --primary: #8b5cf6;
            --primary-hover: #7c3aed;
            --bg: #faf8ff;
            --card-bg: #ffffff;
            --text-main: #1e1b4b;
            --text-muted: #6b6684;
            --border: #e9e5f5;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
            background-color: var(--bg);
            color: var(--text-main);
            padding: 30px 16px;
            line-height: 1.5;
        }
        .container {
            max-width: 860px;
            margin: 0 auto;
        }
        .header-card {
            background: linear-gradient(135deg, #8b5cf6, #7c3aed);
            color: white;
            padding: 24px 28px;
            border-radius: 16px;
            margin-bottom: 24px;
            box-shadow: 0 10px 25px -5px rgba(13, 148, 136, 0.2);
        }
        .header-card h1 { font-size: 24px; font-weight: 800; margin-bottom: 8px; }
        .header-card p { opacity: 0.9; font-size: 14px; }
        .card {
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 24px;
            margin-bottom: 20px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .card-title {
            font-size: 17px;
            font-weight: 700;
            margin-bottom: 14px;
            display: flex;
            align-items: center;
            gap: 8px;
            color: #0f172a;
        }
        .alert {
            padding: 14px 18px;
            border-radius: 10px;
            font-size: 14px;
            margin-bottom: 20px;
        }
        .alert-success { background: #ecfdf5; border: 1px solid #a7f3d0; color: #065f46; }
        .alert-danger { background: #fef2f2; border: 1px solid #fecaca; color: #991b1b; }
        .alert-info { background: #f0fdfa; border: 1px solid #ccfbf1; color: #115e59; }
        .alert-warning { background: #fffbeb; border: 1px solid #fde68a; color: #92400e; }
        
        .form-group { margin-bottom: 16px; }
        label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; }
        input, select {
            width: 100%;
            padding: 10px 14px;
            border: 1px solid var(--border);
            border-radius: 8px;
            font-size: 14px;
            font-family: inherit;
        }
        input:focus, select:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(13, 148, 136, 0.15);
        }
        .btn {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 10px 18px;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            border: none;
            text-decoration: none;
            transition: all 0.2s;
        }
        .btn-primary { background: var(--primary); color: white; }
        .btn-primary:hover { background: var(--primary-hover); }
        .btn-success { background: #16a34a; color: white; }
        .btn-success:hover { background: #15803d; }
        .btn-outline { background: white; border: 1px solid var(--border); color: #334155; }
        .btn-outline:hover { background: #f1f5f9; }
        .btn-block { width: 100%; }

        table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 12px; }
        th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--border); }
        th { background: #f8fafc; font-weight: 700; color: #475569; }
        .badge {
            display: inline-block;
            padding: 2px 8px;
            border-radius: 6px;
            font-size: 11px;
            font-weight: 600;
            text-transform: capitalize;
        }
        .badge-pengelola { background: #f3e8ff; color: #7e22ce; }
        .badge-penghuni { background: #e0f2fe; color: #0369a1; }
        .badge-teknisi { background: #fef3c7; color: #b45309; }
        code { font-family: 'JetBrains Mono', monospace; background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 12px; }
        .reason-box {
            background: #fff;
            border-left: 4px solid #0d9488;
            padding: 14px 18px;
            border-radius: 0 8px 8px 0;
            margin-bottom: 20px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 640px) { .grid-2 { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
<div class="container">

    <div class="header-card">
        <h1>Alat Sinkronisasi & Pemulihan Sandi MySQL</h1>
        <p>Solusi mandiri PHP Native untuk XAMPP: Mengatasi "Kata sandi salah" dan memudahkan pengaturan password ke database MySQL secara langsung.</p>
    </div>

    <!-- Kotak Penjelasan: Mengapa Kata Sandi Sebelumnya Bisa Salah di XAMPP -->
    <div class="reason-box">
        <h3 style="font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 6px;">
            🔍 Kenapa kata sandi Anda di XAMPP sebelumnya dinyatakan salah?
        </h3>
        <p style="font-size: 13px; color: #475569; line-height: 1.6;">
            1. <strong>Pengeditan di phpMyAdmin tanpa Hashing:</strong> Jika Anda mengubah password di phpMyAdmin dengan mengetikkan teks biasa (misal: <code>123456</code> atau <code>1sampai11</code>), fungsi <code>password_verify()</code> PHP menolaknya karena menganggap teks tersebut bukan hash Bcrypt 60-karakter resmi.<br>
            2. <strong>Versi login.php kami sekarang telah dilengkapi fitur pintar:</strong> Mendukung verifikasi teks biasa (plaintext), otomatis meng-upgrade ke Bcrypt, dan menyediakan form di bawah ini agar Anda bisa memasukkan password apa pun yang Anda inginkan ke MySQL!
        </p>
    </div>

    <?php if (!empty($message)): ?>
        <div class="alert alert-<?= $message_type ?>">
            <?= $message ?>
        </div>
    <?php endif; ?>

    <!-- OPSI 1: 1-Klik Reset Semua Sandi Mudah -->
    <div class="card" style="border-top: 4px solid #16a34a;">
        <div class="card-title">
            <span>⚡ Opsi 1: Reset Cepat Semua Akun ke Kata Sandi Mudah (Direkomendasikan)</span>
        </div>
        <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
            Tombol ini akan secara otomatis memperbarui database MySQL Anda dan menetapkan password sederhana tanpa ribet:
        </p>
        <ul style="font-size: 13px; color: #334155; margin-left: 20px; margin-bottom: 16px; line-height: 1.8;">
            <li><strong>Pengelola:</strong> <code>vaniaraissa0@gmail.com</code> &rarr; Kata sandi: <code>1sampai11</code> (atau bisa juga login pakai <code>123456</code>)</li>
            <li><strong>Penghuni:</strong> <code>nola@koscare.id</code> &rarr; Kata sandi: <code>123456</code></li>
            <li><strong>Teknisi:</strong> <code>joko@koscare.id</code> &rarr; Kata sandi: <code>123456</code></li>
            <li>Status paksa ganti sandi (<em>must_change_password</em>) otomatis dinonaktifkan sehingga langsung masuk ke Dashboard!</li>
        </ul>
        <form method="POST" action="">
            <input type="hidden" name="action" value="reset_all_simple">
            <button type="submit" class="btn btn-success" style="font-size: 15px; padding: 12px 24px;">
                ✓ Terapkan Reset Semua Kata Sandi Mudah ke MySQL
            </button>
        </form>
    </div>

    <!-- OPSI 2: Set Kata Sandi Kustom (Password yang Sudah Anda Buat Sebelumnya) -->
    <div class="card" style="border-top: 4px solid var(--primary);">
        <div class="card-title">
            <span>✏️ Opsi 2: Atur Kata Sandi Baru Sesuai Keinginan Anda ke MySQL</span>
        </div>
        <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 16px;">
            Punya password yang sudah Anda buat sebelumnya? Masukkan di sini, sistem PHP Native akan langsung meng-hash dan menyimpannya ke MySQL dengan benar.
        </p>
        <form method="POST" action="">
            <input type="hidden" name="action" value="update_custom">
            
            <div class="grid-2">
                <div class="form-group">
                    <label for="email">Pilih / Ketik Alamat Email Akun:</label>
                    <?php if (!empty($users)): ?>
                        <select name="email" id="email" required>
                            <?php foreach ($users as $u): ?>
                                <option value="<?= htmlspecialchars($u['email']) ?>">
                                    <?= htmlspecialchars($u['nama_lengkap']) ?> (<?= htmlspecialchars($u['email']) ?>) - [<?= strtoupper($u['role']) ?>]
                                </option>
                            <?php endforeach; ?>
                        </select>
                    <?php else: ?>
                        <input type="email" name="email" id="email" value="vaniaraissa0@gmail.com" placeholder="nama@email.com" required>
                    <?php endif; ?>
                </div>

                <div class="form-group">
                    <label for="new_password">Kata Sandi Baru yang Anda Inginkan:</label>
                    <input type="text" name="new_password" id="new_password" placeholder="Contoh: 123456 atau rahasia123" required>
                </div>
            </div>

            <button type="submit" class="btn btn-primary">
                Simpan Kata Sandi ke MySQL Sekarang
            </button>
        </form>
    </div>

    <!-- DAFTAR PENGGUNA DI MYSQL SAAT INI -->
    <div class="card">
        <div class="card-title" style="justify-content: space-between;">
            <span>📋 Daftar Akun di Database MySQL 'koscare'</span>
            <?php if ($table_exists): ?>
                <span style="font-size: 12px; font-weight: normal; color: #16a34a;">● Tabel `users` Aktif (<?= count($users) ?> Akun)</span>
            <?php else: ?>
                <span style="font-size: 12px; font-weight: normal; color: #dc2626;">● Tabel `users` Belum Ditemukan</span>
            <?php endif; ?>
        </div>

        <?php if ($table_exists && !empty($users)): ?>
            <div style="overflow-x: auto;">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Nama Lengkap</th>
                            <th>Email</th>
                            <th>Peran</th>
                            <th>Kamar</th>
                            <th>Status Hash Sandi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($users as $u): ?>
                            <tr>
                                <td><?= $u['id'] ?></td>
                                <td><strong><?= htmlspecialchars($u['nama_lengkap']) ?></strong></td>
                                <td><code><?= htmlspecialchars($u['email']) ?></code></td>
                                <td>
                                    <span class="badge badge-<?= $u['role'] ?>"><?= $u['role'] ?></span>
                                </td>
                                <td><?= $u['nomor_kamar'] ? 'Kamar ' . htmlspecialchars($u['nomor_kamar']) : '-' ?></td>
                                <td>
                                    <?php if (str_starts_with($u['password'], '$2y$') || str_starts_with($u['password'], '$2a$')): ?>
                                        <span style="color: #16a34a; font-weight: 600;">✓ Bcrypt Valid (Aman)</span>
                                    <?php else: ?>
                                        <span style="color: #ea580c; font-weight: 600;">⚠️ Teks Biasa / Perlu Rehash</span>
                                    <?php endif; ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php else: ?>
            <p style="font-size: 13px; color: var(--text-muted); margin-bottom: 14px;">
                Tabel `users` belum dibuat di database koscare. Klik tombol di bawah untuk mengimpor skema awal secara otomatis:
            </p>
            <form method="POST" action="">
                <input type="hidden" name="action" value="init_schema">
                <button type="submit" class="btn btn-outline">
                    🔄 Inisialisasi Otomatis Tabel & Data Awal dari koscare.sql
                </button>
            </form>
        <?php endif; ?>

        <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; flex-wrap: gap;">
            <a href="login.php" class="btn btn-primary" style="font-size: 14px;">
                &larr; Buka Halaman Login KosCare
            </a>
            <span style="font-size: 12px; color: var(--text-muted);">
                URL Aplikasi: <code>http://localhost/koscare/</code>
            </span>
        </div>
    </div>

</div>
</body>
</html>
