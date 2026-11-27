<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('penghuni');
enforce_feature_access($pdo, 'riwayat_perbaikan');

$user = current_user();

$stmt = $pdo->prepare("SELECT r.*, c.nama as kategori_nama, t.nama_lengkap as teknisi_nama, sr.rating, sr.ulasan as rating_ulasan 
    FROM reports r 
    JOIN categories c ON r.kategori_id = c.id 
    LEFT JOIN users t ON r.teknisi_id = t.id 
    LEFT JOIN service_ratings sr ON r.id = sr.report_id 
    WHERE r.user_id = ? AND r.status = 'Selesai' 
    ORDER BY r.tanggal_penyelesaian DESC");
$stmt->execute([$user['id']]);
$completed_reports = $stmt->fetchAll();

$page_title = 'Riwayat Perbaikan Selesai';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header">
            <h2>Riwayat Perbaikan Selesai</h2>
            <p class="text-muted">Arsip fasilitas kamar Anda yang telah selesai diperbaiki beserta catatan teknisi dan penilaian Anda.</p>
        </div>

        <div class="card">
            <?php if (empty($completed_reports)): ?>
                <div class="empty-state">
                    <p class="text-muted">Belum ada riwayat perbaikan yang berstatus selesai.</p>
                </div>
            <?php else: ?>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>No. Tiket</th>
                                <th>Masalah Fasilitas</th>
                                <th>Kategori</th>
                                <th>Teknisi</th>
                                <th>Tanggal Tuntas</th>
                                <th>Penilaian Anda</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($completed_reports as $r): ?>
                                <tr>
                                    <td><strong class="text-mono"><?= e($r['nomor_laporan']) ?></strong></td>
                                    <td><?= e($r['judul']) ?></td>
                                    <td><?= e($r['kategori_nama']) ?></td>
                                    <td><?= e($r['teknisi_nama'] ?? 'Tim Pengelola') ?></td>
                                    <td><?= format_tgl_indo($r['tanggal_penyelesaian']) ?></td>
                                    <td>
                                        <?php if (!empty($r['rating'])): ?>
                                            <span style="color: #d97706; font-weight: bold;">★ <?= (int)$r['rating'] ?>/5</span>
                                        <?php else: ?>
                                            <span class="text-muted">Belum dinilai</span>
                                        <?php endif; ?>
                                    </td>
                                    <td>
                                        <a href="<?= BASE_URL ?>penghuni/laporan-detail.php?id=<?= $r['id'] ?>" class="btn btn-sm btn-outline">Lihat Catatan</a>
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
