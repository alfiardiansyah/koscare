<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/app.php';

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    
    $nama_lengkap  = trim($_POST['nama_lengkap'] ?? '');
    $email         = trim($_POST['email'] ?? '');
    $password      = $_POST['password'] ?? '';
    $nomor_telepon = trim($_POST['nomor_telepon'] ?? '');
    $nomor_kamar   = trim($_POST['nomor_kamar'] ?? '');
    
    if (empty($nama_lengkap) || empty($email) || empty($password) || empty($nomor_telepon) || empty($nomor_kamar)) {
        $error = 'Semua kolom formulir pendaftaran wajib diisi.';
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error = 'Format alamat email tidak valid.';
    } elseif (strlen($password) < 6) {
        $error = 'Kata sandi minimal 6 karakter.';
    } else {
        $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            $error = 'Alamat email ini sudah terdaftar. Silakan gunakan email lain atau masuk.';
        } else {
            $password_hash = password_hash($password, PASSWORD_BCRYPT);
            $stmt = $pdo->prepare("INSERT INTO users (nama_lengkap, email, password, nomor_telepon, role, nomor_kamar, status_aktif, created_at) 
                                   VALUES (?, ?, ?, ?, 'penghuni', ?, 1, NOW())");
            $stmt->execute([$nama_lengkap, $email, $password_hash, $nomor_telepon, $nomor_kamar]);
            
            header("Location: " . BASE_URL . "login.php?msg=registered");
            exit;
        }
    }
}

// Ambil daftar nomor kamar yang tersedia
$kamar_list = $pdo->query("SELECT nomor_kamar FROM rooms WHERE status = 'tersedia' ORDER BY nomor_kamar ASC")->fetchAll();

$page_title = 'Pendaftaran Akun Penghuni';
require_once __DIR__ . '/includes/header.php';
?>

<div class="auth-wrapper">
    <div class="auth-card">
        <div class="auth-header">
            <span class="auth-logo-badge">KC</span>
            <h2>Registrasi Penghuni Baru</h2>
            <p>Daftarkan akun Anda untuk melaporkan kerusakan fasilitas</p>
        </div>

        <?php if (!empty($error)): ?>
            <div class="alert alert-danger"><?= e($error) ?></div>
        <?php endif; ?>

        <form method="POST" action="" class="auth-form">
            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">

            <div class="form-group">
                <label for="nama_lengkap">Nama Lengkap</label>
                <input type="text" id="nama_lengkap" name="nama_lengkap" class="form-control" placeholder="Contoh: Nola Putri Utami" value="<?= e($_POST['nama_lengkap'] ?? '') ?>" required>
            </div>

            <div class="form-group">
                <label for="email">Alamat Email Aktif</label>
                <input type="email" id="email" name="email" class="form-control" placeholder="nama@email.com" value="<?= e($_POST['email'] ?? '') ?>" required>
            </div>

            <div class="grid-2">
                <div class="form-group">
                    <label for="nomor_kamar">Nomor Kamar</label>
                    <select id="nomor_kamar" name="nomor_kamar" class="form-control" required>
                        <option value="">-- Pilih Kamar --</option>
                        <?php if (!empty($kamar_list)): ?>
                            <?php foreach ($kamar_list as $km): ?>
                                <option value="<?= e($km['nomor_kamar']) ?>" <?= (($_POST['nomor_kamar'] ?? '') === $km['nomor_kamar']) ? 'selected' : '' ?>>
                                    Kamar <?= e($km['nomor_kamar']) ?>
                                </option>
                            <?php endforeach; ?>
                        <?php else: ?>
                            <option value="101">Kamar 101</option>
                            <option value="201">Kamar 201</option>
                            <option value="204">Kamar 204</option>
                            <option value="302">Kamar 302</option>
                        <?php endif; ?>
                    </select>
                </div>

                <div class="form-group">
                    <label for="nomor_telepon">No. WhatsApp</label>
                    <input type="text" id="nomor_telepon" name="nomor_telepon" class="form-control" placeholder="08xxxxxxxxxx" value="<?= e($_POST['nomor_telepon'] ?? '') ?>" required>
                </div>
            </div>

            <div class="form-group">
                <label for="password">Kata Sandi (Min. 6 Karakter)</label>
                <div class="password-wrapper">
                    <input type="password" id="password" name="password" class="form-control" placeholder="••••••••" required>
                    <button type="button" class="btn-toggle-password" onclick="togglePasswordVisibility('password')">Tampilkan</button>
                </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block">Daftar Sebagai Penghuni</button>
        </form>

        <div class="auth-footer">
            <p>Sudah memiliki akun terdaftar? <a href="<?= BASE_URL ?>login.php">Masuk di Sini</a></p>
            <p class="mt-2"><a href="<?= BASE_URL ?>">← Kembali ke Beranda</a></p>
        </div>
    </div>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
