<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$total_penghuni = $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'penghuni' AND status_aktif = 1")->fetchColumn();
$total_kamar    = $pdo->query("SELECT COUNT(*) FROM rooms")->fetchColumn();
$kamar_terisi   = $pdo->query("SELECT COUNT(*) FROM rooms WHERE status = 'terisi'")->fetchColumn();
$total_laporan  = $pdo->query("SELECT COUNT(*) FROM reports")->fetchColumn();
$pending        = $pdo->query("SELECT COUNT(*) FROM reports WHERE status = 'Menunggu'")->fetchColumn();
$proses         = $pdo->query("SELECT COUNT(*) FROM reports WHERE status IN ('Diverifikasi', 'Dijadwalkan', 'Sedang dikerjakan')")->fetchColumn();
$darurat        = $pdo->query("SELECT COUNT(*) FROM reports WHERE urgensi = 'darurat' AND status NOT IN ('Selesai', 'Ditolak')")->fetchColumn();
$selesai        = $pdo->query("SELECT COUNT(*) FROM reports WHERE status = 'Selesai'")->fetchColumn();

// Laporan darurat yang butuh aksi segera
$stmt = $pdo->query("SELECT r.*, u.nama_lengkap as nama_pelapor, c.nama as kategori_nama 
    FROM reports r 
    JOIN users u ON r.user_id = u.id 
    JOIN categories c ON r.kategori_id = c.id 
    WHERE r.urgensi = 'darurat' AND r.status NOT IN ('Selesai', 'Ditolak') 
    ORDER BY r.created_at ASC");
$urgent_reports = $stmt->fetchAll();

// Laporan terbaru
$stmt = $pdo->query("SELECT r.*, u.nama_lengkap as nama_pelapor, c.nama as kategori_nama 
    FROM reports r 
    JOIN users u ON r.user_id = u.id 
    JOIN categories c ON r.kategori_id = c.id 
    ORDER BY r.created_at DESC LIMIT 8");
$recent_reports = $stmt->fetchAll();

$page_title = 'Dashboard Pengelola';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Pusat Kontrol Pengelola Kos</h2>
                <p class="text-muted">Pantau operasional perbaikan, verifikasi laporan masuk, dan kelola teknisi.</p>
            </div>
            <div>
                <a href="<?= BASE_URL ?>pengelola/laporan.php" class="btn btn-primary">Kelola Seluruh Laporan</a>
            </div>
        </div>

        <div class="grid-4 stats-grid">
            <div class="card stat-card">
                <span class="stat-label">Tingkat Okupansi Kamar</span>
                <span class="stat-value"><?= (int)$kamar_terisi ?> / <?= (int)$total_kamar ?> Kamar</span>
            </div>
            <div class="card stat-card border-warning">
                <span class="stat-label">Menunggu Verifikasi</span>
                <span class="stat-value text-warning"><?= (int)$pending ?></span>
            </div>
            <div class="card stat-card border-info">
                <span class="stat-label">Sedang Diproses</span>
                <span class="stat-value text-info"><?= (int)$proses ?></span>
            </div>
            <div class="card stat-card border-danger">
                <span class="stat-label">Laporan Darurat Aktif</span>
                <span class="stat-value text-danger"><?= (int)$darurat ?></span>
            </div>
        </div>

        <?php if (!empty($urgent_reports)): ?>
            <div class="card border-danger mb-4">
                <h3 class="text-danger">⚠️ Laporan Darurat Butuh Respon Cepat</h3>
                <div class="table-responsive mt-3">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>No. Tiket</th>
                                <th>Pelapor / Kamar</th>
                                <th>Judul Kendala</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($urgent_reports as $ur): ?>
                                <tr>
                                    <td><strong class="text-mono"><?= e($ur['nomor_laporan']) ?></strong></td>
                                    <td><?= e($ur['nama_pelapor']) ?> (Kamar <?= e($ur['nomor_kamar']) ?>)</td>
                                    <td><?= e($ur['judul']) ?></td>
                                    <td><span class="badge badge-status-<?= strtolower(str_replace(' ', '-', $ur['status'])) ?>"><?= e($ur['status']) ?></span></td>
                                    <td>
                                        <a href="<?= BASE_URL ?>pengelola/laporan-detail.php?id=<?= $ur['id'] ?>" class="btn btn-sm btn-primary">Tanggapi Cepat</a>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        <?php endif; ?>

        <div class="card">
            <div class="flex-between">
                <h3>Semua Laporan Masuk Terbaru</h3>
                <a href="<?= BASE_URL ?>pengelola/laporan.php" class="text-sm font-semibold">Buka Pengelolaan Laporan →</a>
            </div>

            <div class="table-responsive mt-3">
                <table class="table">
                    <thead>
                        <tr>
                            <th>No. Laporan</th>
                            <th>Pelapor</th>
                            <th>Kamar</th>
                            <th>Judul Masalah</th>
                            <th>Kategori</th>
                            <th>Urgensi</th>
                            <th>Status</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($recent_reports as $r): ?>
                            <tr>
                                <td><strong class="text-mono"><?= e($r['nomor_laporan']) ?></strong></td>
                                <td><?= e($r['nama_pelapor']) ?></td>
                                <td><?= e($r['nomor_kamar']) ?></td>
                                <td><?= e($r['judul']) ?></td>
                                <td><?= e($r['kategori_nama']) ?></td>
                                <td><span class="badge badge-urgensi-<?= e($r['urgensi']) ?>"><?= ucfirst(e($r['urgensi'])) ?></span></td>
                                <td><span class="badge badge-status-<?= strtolower(str_replace(' ', '-', $r['status'])) ?>"><?= e($r['status']) ?></span></td>
                                <td>
                                    <a href="<?= BASE_URL ?>pengelola/laporan-detail.php?id=<?= $r['id'] ?>" class="btn btn-sm btn-outline">Proses</a>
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
