<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('penghuni');

$user = current_user();

// Pengumuman aktif untuk penghuni
$stmt = $pdo->query("SELECT * FROM announcements WHERE is_active = 1 AND target_role IN ('semua', 'penghuni') ORDER BY created_at DESC LIMIT 3");
$announcements = $stmt->fetchAll();

// Detail kamar hunian
$stmt = $pdo->prepare("SELECT * FROM rooms WHERE nomor_kamar = ? LIMIT 1");
$stmt->execute([$user['nomor_kamar']]);
$kamar_info = $stmt->fetch();

// Statistik laporan saya
$stmt = $pdo->prepare("SELECT 
    COUNT(*) as total,
    SUM(CASE WHEN status = 'Menunggu' THEN 1 ELSE 0 END) as pending,
    SUM(CASE WHEN status IN ('Diverifikasi', 'Dijadwalkan', 'Sedang dikerjakan') THEN 1 ELSE 0 END) as proses,
    SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as selesai
    FROM reports WHERE user_id = ?");
$stmt->execute([$user['id']]);
$stats = $stmt->fetch();

// 5 Laporan terbaru
$stmt = $pdo->prepare("SELECT r.*, c.nama as kategori_nama 
    FROM reports r 
    JOIN categories c ON r.kategori_id = c.id 
    WHERE r.user_id = ? 
    ORDER BY r.created_at DESC LIMIT 5");
$stmt->execute([$user['id']]);
$recent_reports = $stmt->fetchAll();

$page_title = 'Dashboard Penghuni';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Halo, <?= e($user['nama_lengkap']) ?>! 👋</h2>
                <p class="text-muted">Kamar <?= e($user['nomor_kamar']) ?> · Selamat datang di sistem pelaporan fasilitas KosCare.</p>
            </div>
            <div>
                <a href="<?= BASE_URL ?>penghuni/laporan-buat.php" class="btn btn-primary">+ Buat Laporan Kerusakan</a>
            </div>
        </div>

        <!-- Papan Pengumuman Resmi -->
        <?php if (!empty($announcements)): ?>
            <div class="card mb-4" style="background: #f0fdfa; border-color: #99f6e4;">
                <div class="flex-between">
                    <h3 style="color: #0f766e;">📢 Pengumuman Kos Terkini</h3>
                </div>
                <div class="mt-2 divide-y divide-teal-100">
                    <?php foreach ($announcements as $an): ?>
                        <div class="py-2">
                            <strong><?= e($an['judul']) ?></strong>
                            <p class="text-sm text-muted mt-1"><?= e($an['konten']) ?></p>
                            <span class="text-xs text-muted"><?= format_tgl_indo($an['tanggal_publikasi']) ?></span>
                        </div>
                    <?php endforeach; ?>
                </div>
            </div>
        <?php endif; ?>

        <!-- Kartu Statistik -->
        <div class="grid-4 stats-grid">
            <div class="card stat-card">
                <span class="stat-label">Total Laporan Saya</span>
                <span class="stat-value"><?= (int)($stats['total'] ?? 0) ?></span>
            </div>
            <div class="card stat-card border-warning">
                <span class="stat-label">Menunggu Verifikasi</span>
                <span class="stat-value text-warning"><?= (int)($stats['pending'] ?? 0) ?></span>
            </div>
            <div class="card stat-card border-info">
                <span class="stat-label">Sedang Diproses</span>
                <span class="stat-value text-info"><?= (int)($stats['proses'] ?? 0) ?></span>
            </div>
            <div class="card stat-card border-success">
                <span class="stat-label">Selesai Diperbaiki</span>
                <span class="stat-value text-success"><?= (int)($stats['selesai'] ?? 0) ?></span>
            </div>
        </div>

        <div class="grid-3 mt-4">
            <!-- Kolom Laporan Terbaru -->
            <div class="col-span-2">
                <div class="card">
                    <div class="flex-between">
                        <h3>Laporan Kerusakan Terbaru Saya</h3>
                        <a href="<?= BASE_URL ?>penghuni/laporan-saya.php" class="text-sm font-semibold">Lihat Semua →</a>
                    </div>

                    <?php if (empty($recent_reports)): ?>
                        <div class="empty-state">
                            <p class="text-muted">Belum ada laporan kerusakan yang Anda kirimkan.</p>
                            <a href="<?= BASE_URL ?>penghuni/laporan-buat.php" class="btn btn-outline btn-sm mt-2">+ Buat Laporan Pertama</a>
                        </div>
                    <?php else: ?>
                        <div class="table-responsive mt-3">
                            <table class="table">
                                <thead>
                                    <tr>
                                        <th>No. Tiket</th>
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
                                            <td><?= e($r['judul']) ?></td>
                                            <td><?= e($r['kategori_nama']) ?></td>
                                            <td><span class="badge badge-urgensi-<?= e($r['urgensi']) ?>"><?= ucfirst(e($r['urgensi'])) ?></span></td>
                                            <td><span class="badge badge-status-<?= strtolower(str_replace(' ', '-', $r['status'])) ?>"><?= e($r['status']) ?></span></td>
                                            <td>
                                                <a href="<?= BASE_URL ?>penghuni/laporan-detail.php?id=<?= $r['id'] ?>" class="btn btn-sm btn-outline">Detail</a>
                                            </td>
                                        </tr>
                                    <?php endforeach; ?>
                                </tbody>
                            </table>
                        </div>
                    <?php endif; ?>
                </div>
            </div>

            <!-- Kolom Informasi Kamar -->
            <div>
                <div class="card">
                    <h3>Kamar Anda</h3>
                    <div class="mt-3 space-y-2">
                        <div class="flex-between text-sm py-1 border-b">
                            <span class="text-muted">Nomor Kamar:</span>
                            <strong>Kamar <?= e($user['nomor_kamar']) ?></strong>
                        </div>
                        <?php if ($kamar_info): ?>
                            <div class="flex-between text-sm py-1 border-b">
                                <span class="text-muted">Tipe Kamar:</span>
                                <strong><?= e($kamar_info['tipe']) ?> (Lt. <?= (int)$kamar_info['lantai'] ?>)</strong>
                            </div>
                            <div class="text-sm py-1">
                                <span class="text-muted block">Fasilitas Standar:</span>
                                <p class="text-xs text-muted mt-1"><?= e($kamar_info['fasilitas']) ?></p>
                            </div>
                        <?php endif; ?>
                    </div>

                    <div class="mt-4 pt-3 border-t">
                        <a href="<?= BASE_URL ?>penghuni/bantuan.php" class="btn btn-outline btn-block btn-sm">Bantuan & Kontak Darurat</a>
                    </div>
                </div>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
