<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('penghuni');

$user = current_user();
$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    
    if ($action === 'update_kontak') {
        $telp = trim($_POST['nomor_telepon'] ?? '');
        if (!empty($telp)) {
            $stmt = $pdo->prepare("UPDATE users SET nomor_telepon = ? WHERE id = ?");
            $stmt->execute([$telp, $user['id']]);
            $_SESSION['user']['nomor_telepon'] = $telp;
            $message = 'Nomor WhatsApp berhasil diperbarui!';
        }
    } elseif ($action === 'ganti_password') {
        $lama = $_POST['password_lama'] ?? '';
        $baru = $_POST['password_baru'] ?? '';
        $konf = $_POST['konfirmasi_password'] ?? '';
        
        $stmt = $pdo->prepare("SELECT password FROM users WHERE id = ?");
        $stmt->execute([$user['id']]);
        $currentPassHash = $stmt->fetchColumn();
        
        if (!password_verify($lama, $currentPassHash)) {
            $error = 'Kata sandi saat ini salah.';
        } elseif (strlen($baru) < 6) {
            $error = 'Kata sandi baru minimal 6 karakter.';
        } elseif ($baru !== $konf) {
            $error = 'Konfirmasi kata sandi baru tidak cocok.';
        } else {
            $hash = password_hash($baru, PASSWORD_BCRYPT);
            $stmt = $pdo->prepare("UPDATE users SET password = ? WHERE id = ?");
            $stmt->execute([$hash, $user['id']]);
            $message = 'Kata sandi Anda berhasil diperbarui!';
        }
    }
}

$page_title = 'Profil Akun Penghuni';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header">
            <h2>Profil & Pengaturan Akun</h2>
            <p class="text-muted">Kelola nomor kontak aktif dan perbarui kata sandi akun penghuni kos Anda.</p>
        </div>

        <?php if (!empty($message)): ?>
            <div class="alert alert-success"><?= e($message) ?></div>
        <?php endif; ?>
        <?php if (!empty($error)): ?>
            <div class="alert alert-danger"><?= e($error) ?></div>
        <?php endif; ?>

        <div class="grid-2">
            <div class="card">
                <h3>Informasi Penghuni</h3>
                <form method="POST" action="" class="app-form mt-3">
                    <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                    <input type="hidden" name="action" value="update_kontak">

                    <div class="form-group">
                        <label>Nama Lengkap</label>
                        <input type="text" class="form-control" value="<?= e($user['nama_lengkap']) ?>" disabled>
                    </div>

                    <div class="form-group">
                        <label>Alamat Email</label>
                        <input type="text" class="form-control" value="<?= e($user['email']) ?>" disabled>
                    </div>

                    <div class="form-group">
                        <label>Nomor Kamar</label>
                        <input type="text" class="form-control" value="Kamar <?= e($user['nomor_kamar']) ?>" disabled>
                    </div>

                    <div class="form-group">
                        <label for="nomor_telepon">Nomor WhatsApp Aktif</label>
                        <input type="text" id="nomor_telepon" name="nomor_telepon" class="form-control" value="<?= e($user['nomor_telepon']) ?>" required>
                    </div>

                    <button type="submit" class="btn btn-primary">Simpan Nomor Kontak</button>
                </form>
            </div>

            <div class="card">
                <h3>Perbarui Kata Sandi</h3>
                <form method="POST" action="" class="app-form mt-3">
                    <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                    <input type="hidden" name="action" value="ganti_password">

                    <div class="form-group">
                        <label for="password_lama">Kata Sandi Saat Ini</label>
                        <input type="password" id="password_lama" name="password_lama" class="form-control" required>
                    </div>

                    <div class="form-group">
                        <label for="password_baru">Kata Sandi Baru (Min. 6 Karakter)</label>
                        <input type="password" id="password_baru" name="password_baru" class="form-control" required>
                    </div>

                    <div class="form-group">
                        <label for="konfirmasi_password">Konfirmasi Kata Sandi Baru</label>
                        <input type="password" id="konfirmasi_password" name="konfirmasi_password" class="form-control" required>
                    </div>

                    <button type="submit" class="btn btn-primary">Ganti Kata Sandi</button>
                </form>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
