<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('penghuni');

$user = current_user();
$status_filter = $_GET['status'] ?? '';
$search = trim($_GET['q'] ?? '');

$query = "SELECT r.*, c.nama as kategori_nama, t.nama_lengkap as teknisi_nama 
          FROM reports r 
          JOIN categories c ON r.kategori_id = c.id 
          LEFT JOIN users t ON r.teknisi_id = t.id 
          WHERE r.user_id = ?";
$params = [$user['id']];

if (!empty($status_filter)) {
    $query .= " AND r.status = ?";
    $params[] = $status_filter;
}

if (!empty($search)) {
    $query .= " AND (r.judul LIKE ? OR r.nomor_laporan LIKE ? OR r.lokasi LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $params[] = "%$search%";
}

$query .= " ORDER BY r.created_at DESC";
$stmt = $pdo->prepare($query);
$stmt->execute($params);
$reports = $stmt->fetchAll();

$page_title = 'Daftar Laporan Saya';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Riwayat Laporan Saya</h2>
                <p class="text-muted">Pantau status verifikasi, jadwal teknisi, dan riwayat penyelesaian laporan Anda.</p>
            </div>
            <div>
                <a href="<?= BASE_URL ?>penghuni/laporan-buat.php" class="btn btn-primary">+ Buat Laporan Baru</a>
            </div>
        </div>

        <!-- Filter & Search Toolbar -->
        <div class="card mb-4 p-3">
            <form method="GET" action="" class="flex-gap" style="align-items: center; flex-wrap: wrap;">
                <input type="text" name="q" class="form-control" style="max-width: 280px;" placeholder="Cari nomor tiket / masalah..." value="<?= e($search) ?>">
                
                <select name="status" class="form-control" style="max-width: 200px;">
                    <option value="">Semua Status</option>
                    <option value="Menunggu" <?= $status_filter === 'Menunggu' ? 'selected' : '' ?>>Menunggu</option>
                    <option value="Diverifikasi" <?= $status_filter === 'Diverifikasi' ? 'selected' : '' ?>>Diverifikasi</option>
                    <option value="Dijadwalkan" <?= $status_filter === 'Dijadwalkan' ? 'selected' : '' ?>>Dijadwalkan</option>
                    <option value="Sedang dikerjakan" <?= $status_filter === 'Sedang dikerjakan' ? 'selected' : '' ?>>Sedang dikerjakan</option>
                    <option value="Selesai" <?= $status_filter === 'Selesai' ? 'selected' : '' ?>>Selesai</option>
                    <option value="Ditolak" <?= $status_filter === 'Ditolak' ? 'selected' : '' ?>>Ditolak</option>
                </select>

                <button type="submit" class="btn btn-outline btn-sm">Filter Data</button>
                <?php if (!empty($status_filter) || !empty($search)): ?>
                    <a href="<?= BASE_URL ?>penghuni/laporan-saya.php" class="text-xs text-muted">Reset</a>
                <?php endif; ?>
            </form>
        </div>

        <div class="card">
            <?php if (empty($reports)): ?>
                <div class="empty-state">
                    <p class="text-muted">Tidak ditemukan laporan kerusakan yang sesuai dengan filter.</p>
                </div>
            <?php else: ?>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>No. Laporan</th>
                                <th>Tanggal Buat</th>
                                <th>Judul Masalah</th>
                                <th>Kategori</th>
                                <th>Urgensi</th>
                                <th>Status</th>
                                <th>Teknisi / Jadwal</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <?php foreach ($reports as $r): ?>
                                <tr>
                                    <td><strong class="text-mono"><?= e($r['nomor_laporan']) ?></strong></td>
                                    <td><?= date('d/m/Y H:i', strtotime($r['created_at'])) ?></td>
                                    <td><?= e($r['judul']) ?></td>
                                    <td><?= e($r['kategori_nama']) ?></td>
                                    <td><span class="badge badge-urgensi-<?= e($r['urgensi']) ?>"><?= ucfirst(e($r['urgensi'])) ?></span></td>
                                    <td><span class="badge badge-status-<?= strtolower(str_replace(' ', '-', $r['status'])) ?>"><?= e($r['status']) ?></span></td>
                                    <td>
                                        <?php if (!empty($r['teknisi_nama'])): ?>
                                            <div><strong><?= e($r['teknisi_nama']) ?></strong></div>
                                            <span class="text-xs text-muted"><?= !empty($r['jadwal_kunjungan']) ? date('d M, H:i', strtotime($r['jadwal_kunjungan'])) : 'Segera' ?></span>
                                        <?php else: ?>
                                            <span class="text-muted">-</span>
                                        <?php endif; ?>
                                    </td>
                                    <td>
                                        <a href="<?= BASE_URL ?>penghuni/laporan-detail.php?id=<?= $r['id'] ?>" class="btn btn-sm btn-outline">Detail & Diskusi</a>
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
