<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/app.php';

$userId = $_SESSION['pending_change_user_id'] ?? null;
if (!$userId) {
    header("Location: " . BASE_URL . "login.php");
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $new_password = $_POST['new_password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';

    if (strlen($new_password) < 6) {
        $error = 'Kata sandi baru minimal 6 karakter.';
    } elseif ($new_password === '1sampai11') {
        $error = 'Kata sandi baru tidak boleh sama dengan kata sandi awal default.';
    } elseif ($new_password !== $confirm_password) {
        $error = 'Konfirmasi kata sandi baru tidak cocok.';
    } else {
        $hashed = password_hash($new_password, PASSWORD_BCRYPT);
        $stmt = $pdo->prepare("UPDATE users SET password = ?, must_change_password = 0 WHERE id = ?");
        $stmt->execute([$hashed, $userId]);

        $stmtUser = $pdo->prepare("SELECT * FROM users WHERE id = ?");
        $stmtUser->execute([$userId]);
        $user = $stmtUser->fetch();

        unset($_SESSION['pending_change_user_id']);
        unset($_SESSION['pending_change_user_email']);
        session_regenerate_id(true);

        $_SESSION['user'] = [
            'id'            => $user['id'],
            'nama_lengkap'  => $user['nama_lengkap'],
            'email'         => $user['email'],
            'role'          => $user['role'],
            'nomor_kamar'   => $user['nomor_kamar'],
            'nomor_telepon' => $user['nomor_telepon']
        ];

        log_activity($pdo, $user['id'], 'Ganti Kata Sandi Awal', 'Pengguna berhasil mengganti kata sandi awal');

        if ($user['role'] === 'pengelola') {
            header("Location: " . BASE_URL . "pengelola/dashboard.php");
        } else {
            header("Location: " . BASE_URL . "penghuni/dashboard.php");
        }
        exit;
    }
}

$page_title = 'Ganti Kata Sandi Wajib';
require_once __DIR__ . '/includes/header.php';
?>

<div class="auth-wrapper">
    <div class="auth-card">
        <div class="auth-header">
            <span class="auth-logo-badge">KC</span>
            <h2>Ganti Kata Sandi Pertama</h2>
            <p>Demi keamanan akun, Anda diwajibkan membuat kata sandi baru sebelum mengakses dashboard.</p>
        </div>

        <?php if (!empty($error)): ?>
            <div class="alert alert-danger"><?= e($error) ?></div>
        <?php endif; ?>

        <form method="POST" action="" class="auth-form">
            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">

            <div class="form-group">
                <label for="new_password">Kata Sandi Baru (Min. 6 Karakter)</label>
                <div class="password-wrapper">
                    <input type="password" id="new_password" name="new_password" class="form-control" placeholder="••••••••" required autofocus>
                    <button type="button" class="btn-toggle-password" onclick="togglePasswordVisibility('new_password')">Tampilkan</button>
                </div>
            </div>

            <div class="form-group">
                <label for="confirm_password">Konfirmasi Kata Sandi Baru</label>
                <div class="password-wrapper">
                    <input type="password" id="confirm_password" name="confirm_password" class="form-control" placeholder="••••••••" required>
                    <button type="button" class="btn-toggle-password" onclick="togglePasswordVisibility('confirm_password')">Tampilkan</button>
                </div>
            </div>

            <button type="submit" class="btn btn-primary btn-block">Simpan Kata Sandi & Masuk</button>
        </form>
    </div>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
