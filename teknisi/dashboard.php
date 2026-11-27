<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('teknisi');

$user = current_user();

$stmt = $pdo->prepare("SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN status IN ('Dijadwalkan', 'Sedang dikerjakan') THEN 1 ELSE 0 END) as aktif,
    SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as selesai
    FROM reports WHERE teknisi_id = ?");
$stmt->execute([$user['id']]);
$stats = $stmt->fetch();

$stmt = $pdo->prepare("SELECT r.*, u.nama_lengkap as nama_penghuni, u.nomor_telepon as penghuni_telp, c.nama as kategori_nama 
    FROM reports r 
    JOIN users u ON r.user_id = u.id 
    JOIN categories c ON r.kategori_id = c.id 
    WHERE r.teknisi_id = ? 
    ORDER BY CASE WHEN r.status = 'Sedang dikerjakan' THEN 1 WHEN r.status = 'Dijadwalkan' THEN 2 ELSE 3 END, r.created_at DESC");
$stmt->execute([$user['id']]);
$my_tasks = $stmt->fetchAll();

$page_title = 'Dashboard Teknisi';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Halo, <?= e($user['nama_lengkap']) ?>! 🛠️</h2>
                <p class="text-muted">Spesialisasi: <?= e($user['keahlian']) ?> · Daftar Surat Perintah Kerja (SPK) perbaikan fasilitas.</p>
            </div>
        </div>

        <div class="grid-3 stats-grid">
            <div class="card stat-card">
                <span class="stat-label">Total Ditugaskan</span>
                <span class="stat-value"><?= (int)($stats['total'] ?? 0) ?></span>
            </div>
            <div class="card stat-card border-warning">
                <span class="stat-label">Tugas Aktif Sedang Berjalan</span>
                <span class="stat-value text-warning"><?= (int)($stats['aktif'] ?? 0) ?></span>
            </div>
            <div class="card stat-card border-success">
                <span class="stat-label">Pekerjaan Tuntas Selesai</span>
                <span class="stat-value text-success"><?= (int)($stats['selesai'] ?? 0) ?></span>
            </div>
        </div>

        <div class="card mt-4">
            <h3>Daftar Tugas Perbaikan Saya</h3>
            <?php if (empty($my_tasks)): ?>
                <div class="empty-state">
                    <p class="text-muted">Belum ada tugas perbaikan yang ditugaskan ke Anda saat ini.</p>
                </div>
            <?php else: ?>
                <div class="table-responsive mt-3">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>No. Tiket</th>
                                <th>Kamar & Lokasi</th>
                                <th>Penghuni</th>
                                <th>Judul Kerusakan</th>
                                <th>Jadwal Estimasi</th>
                                <th>Urgensi</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($my_tasks as $t): ?>
                                <tr>
                                    <td><strong class="text-mono"><?= e($t['nomor_laporan']) ?></strong></td>
                                    <td><strong>Kamar <?= e($t['nomor_kamar']) ?></strong> (<?= e($t['lokasi']) ?>)</td>
                                    <td><?= e($t['nama_penghuni']) ?></td>
                                    <td><?= e($t['judul']) ?></td>
                                    <td><?= !empty($t['jadwal_kunjungan']) ? date('d M, H:i', strtotime($t['jadwal_kunjungan'])) : 'Segera' ?></td>
                                    <td><span class="badge badge-urgensi-<?= e($t['urgensi']) ?>"><?= ucfirst(e($t['urgensi'])) ?></span></td>
                                    <td><span class="badge badge-status-<?= strtolower(str_replace(' ', '-', $t['status'])) ?>"><?= e($t['status']) ?></span></td>
                                    <td>
                                        <a href="<?= BASE_URL ?>teknisi/tugas-detail.php?id=<?= $t['id'] ?>" class="btn btn-sm btn-primary">Buka & Kerjakan</a>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            <?php endif; ?>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
