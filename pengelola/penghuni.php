<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$message = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    if ($action === 'toggle_status') {
        $uid = (int)($_POST['user_id'] ?? 0);
        $new_st = (int)($_POST['status'] ?? 1);
        $stmt = $pdo->prepare("UPDATE users SET status_aktif = ? WHERE id = ? AND role = 'penghuni'");
        $stmt->execute([$new_st, $uid]);
        $message = 'Status akun penghuni berhasil diperbarui.';
    }
}

$stmt = $pdo->query("SELECT u.*, COUNT(r.id) as total_laporan 
    FROM users u 
    LEFT JOIN reports r ON u.id = r.user_id 
    WHERE u.role = 'penghuni' 
    GROUP BY u.id 
    ORDER BY u.created_at DESC");
$penghuni_list = $stmt->fetchAll();

$page_title = 'Data Penghuni Kos';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Data Penghuni Kos</h2>
                <p class="text-muted">Kelola akun penghuni aktif, nomor kamar, kontak WhatsApp, dan status keaktifan.</p>
            </div>
        </div>

        <?php if (!empty($message)): ?>
            <div class="alert alert-success"><?= e($message) ?></div>
        <?php endif; ?>

        <div class="card">
            <div class="table-responsive">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Nama Lengkap</th>
                            <th>Email</th>
                            <th>No. WhatsApp</th>
                            <th>Kamar</th>
                            <th>Total Laporan</th>
                            <th>Status Akun</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($penghuni_list as $p): ?>
                            <tr>
                                <td><strong><?= e($p['nama_lengkap']) ?></strong></td>
                                <td><?= e($p['email']) ?></td>
                                <td><?= e($p['nomor_telepon']) ?></td>
                                <td><span class="badge" style="background:#e0f2fe; color:#0369a1;">Kamar <?= e($p['nomor_kamar']) ?></span></td>
                                <td><?= (int)$p['total_laporan'] ?> Laporan</td>
                                <td>
                                    <?php if ($p['status_aktif']): ?>
                                        <span class="badge badge-success">Aktif</span>
                                    <?php else: ?>
                                        <span class="badge badge-danger">Nonaktif</span>
                                    <?php endif; ?>
                                </td>
                                <td>
                                    <form method="POST" action="" style="display:inline;">
                                        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                                        <input type="hidden" name="action" value="toggle_status">
                                        <input type="hidden" name="user_id" value="<?= $p['id'] ?>">
                                        <input type="hidden" name="status" value="<?= $p['status_aktif'] ? 0 : 1 ?>">
                                        <button type="submit" class="btn btn-sm btn-outline">
                                            <?= $p['status_aktif'] ? 'Nonaktifkan' : 'Aktifkan' ?>
                                        </button>
                                    </form>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
