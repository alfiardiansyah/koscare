<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$message = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();

    $all_features = [
        'dashboard', 'buat_laporan', 'riwayat_laporan', 'detail_status', 
        'info_kamar', 'pengumuman', 'notifikasi', 'jadwal_teknisi', 
        'penilaian_layanan', 'pusat_bantuan', 'profil_penghuni', 'pengaturan_sandi'
    ];
    
    foreach ($all_features as $f) {
        $enabled = isset($_POST[$f]) ? 1 : 0;
        $stmt = $pdo->prepare("UPDATE feature_settings SET is_enabled = ? WHERE feature_key = ?");
        $stmt->execute([$enabled, $f]);
    }
    $message = 'Pengaturan fitur penghuni berhasil disimpan dan ditegakkan ketat di server!';
}

$stmt = $pdo->query("SELECT * FROM feature_settings");
$features = $stmt->fetchAll();
$feat_map = [];
foreach ($features as $f) {
    $feat_map[$f['feature_key']] = (bool)$f['is_enabled'];
}

$page_title = 'Pengaturan Fitur Penghuni';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header">
            <h2>Pengaturan Fitur Penghuni (Server-Enforced Toggles)</h2>
            <p class="text-muted">Atur hak akses menu yang dapat diakses oleh akun penghuni kos secara terpusat.</p>
        </div>

        <?php if (!empty($message)): ?>
            <div class="alert alert-success"><?= e($message) ?></div>
        <?php endif; ?>

        <div class="card" style="max-width: 800px;">
            <form method="POST" action="" class="app-form">
                <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">

                <div class="feature-toggle-list">
                    <?php foreach ($features as $row): ?>
                        <div class="toggle-item flex-between" style="padding: 12px 0; border-bottom: 1px solid #f1f5f9;">
                            <div>
                                <strong><?= e($row['keterangan']) ?></strong>
                                <span class="text-xs text-muted block">Kode sistem: <code><?= e($row['feature_key']) ?></code></span>
                            </div>
                            <label class="switch">
                                <input type="checkbox" name="<?= e($row['feature_key']) ?>" value="1" <?= !empty($feat_map[$row['feature_key']]) ? 'checked' : '' ?>>
                                <span class="slider"></span>
                            </label>
                        </div>
                    <?php endforeach; ?>
                </div>

                <div class="form-actions mt-4">
                    <button type="submit" class="btn btn-primary">Simpan Pengaturan Fitur</button>
                </div>
            </form>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
