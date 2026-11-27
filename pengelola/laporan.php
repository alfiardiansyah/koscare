<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$status_filter = $_GET['status'] ?? '';
$kategori_filter = (int)($_GET['kategori_id'] ?? 0);
$urgensi_filter = $_GET['urgensi'] ?? '';
$search = trim($_GET['q'] ?? '');

$query = "SELECT r.*, u.nama_lengkap as nama_pelapor, c.nama as kategori_nama, t.nama_lengkap as teknisi_nama 
          FROM reports r 
          JOIN users u ON r.user_id = u.id 
          JOIN categories c ON r.kategori_id = c.id 
          LEFT JOIN users t ON r.teknisi_id = t.id 
          WHERE 1=1";
$params = [];

if (!empty($status_filter)) {
    $query .= " AND r.status = ?";
    $params[] = $status_filter;
}
if (!empty($kategori_filter)) {
    $query .= " AND r.kategori_id = ?";
    $params[] = $kategori_filter;
}
if (!empty($urgensi_filter)) {
    $query .= " AND r.urgensi = ?";
    $params[] = $urgensi_filter;
}
if (!empty($search)) {
    $query .= " AND (r.judul LIKE ? OR r.nomor_laporan LIKE ? OR u.nama_lengkap LIKE ? OR r.nomor_kamar LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $params[] = "%$search%";
}

$query .= " ORDER BY r.created_at DESC";
$stmt = $pdo->prepare($query);
$stmt->execute($params);
$reports = $stmt->fetchAll();

$categories = $pdo->query("SELECT * FROM categories ORDER BY nama ASC")->fetchAll();

$page_title = 'Kelola Seluruh Laporan Kerusakan';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Kelola Seluruh Laporan Fasilitas</h2>
                <p class="text-muted">Verifikasi tiket masuk, atur jadwal kunjungan teknisi, dan pantau penyelesaian 6 status.</p>
            </div>
            <div>
                <a href="<?= BASE_URL ?>pengelola/ekspor.php" class="btn btn-outline">Unduh Rekap CSV</a>
            </div>
        </div>

        <!-- Filter Bar -->
        <div class="card mb-4 p-3">
            <form method="GET" action="" class="flex-gap" style="align-items: center; flex-wrap: wrap;">
                <input type="text" name="q" class="form-control" style="max-width: 240px;" placeholder="Cari tiket/pelapor/kamar..." value="<?= e($search) ?>">

                <select name="status" class="form-control" style="max-width: 170px;">
                    <option value="">Semua Status</option>
                    <option value="Menunggu" <?= $status_filter === 'Menunggu' ? 'selected' : '' ?>>Menunggu</option>
                    <option value="Diverifikasi" <?= $status_filter === 'Diverifikasi' ? 'selected' : '' ?>>Diverifikasi</option>
                    <option value="Dijadwalkan" <?= $status_filter === 'Dijadwalkan' ? 'selected' : '' ?>>Dijadwalkan</option>
                    <option value="Sedang dikerjakan" <?= $status_filter === 'Sedang dikerjakan' ? 'selected' : '' ?>>Sedang dikerjakan</option>
                    <option value="Selesai" <?= $status_filter === 'Selesai' ? 'selected' : '' ?>>Selesai</option>
                    <option value="Ditolak" <?= $status_filter === 'Ditolak' ? 'selected' : '' ?>>Ditolak</option>
                </select>

                <select name="kategori_id" class="form-control" style="max-width: 170px;">
                    <option value="">Semua Kategori</option>
                    <?php foreach ($categories as $cat): ?>
                        <option value="<?= $cat['id'] ?>" <?= $kategori_filter == $cat['id'] ? 'selected' : '' ?>><?= e($cat['nama']) ?></option>
                    <?php endforeach; ?>
                </select>

                <select name="urgensi" class="form-control" style="max-width: 150px;">
                    <option value="">Semua Urgensi</option>
                    <option value="darurat" <?= $urgensi_filter === 'darurat' ? 'selected' : '' ?>>Darurat</option>
                    <option value="tinggi" <?= $urgensi_filter === 'tinggi' ? 'selected' : '' ?>>Tinggi</option>
                    <option value="sedang" <?= $urgensi_filter === 'sedang' ? 'selected' : '' ?>>Sedang</option>
                    <option value="rendah" <?= $urgensi_filter === 'rendah' ? 'selected' : '' ?>>Rendah</option>
                </select>

                <button type="submit" class="btn btn-primary btn-sm">Terapkan Filter</button>
                <?php if (!empty($status_filter) || !empty($kategori_filter) || !empty($urgensi_filter) || !empty($search)): ?>
                    <a href="<?= BASE_URL ?>pengelola/laporan.php" class="text-xs text-muted">Reset</a>
                <?php endif; ?>
            </form>
        </div>

        <div class="card">
            <?php if (empty($reports)): ?>
                <div class="empty-state">
                    <p class="text-muted">Tidak ada laporan yang cocok dengan kriteria pencarian.</p>
                </div>
            <?php else: ?>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>No. Laporan</th>
                                <th>Pelapor</th>
                                <th>Kamar</th>
                                <th>Judul Kerusakan</th>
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
                                    <td><?= e($r['nama_pelapor']) ?></td>
                                    <td>Kamar <?= e($r['nomor_kamar']) ?></td>
                                    <td><?= e($r['judul']) ?></td>
                                    <td><?= e($r['kategori_nama']) ?></td>
                                    <td><span class="badge badge-urgensi-<?= e($r['urgensi']) ?>"><?= ucfirst(e($r['urgensi'])) ?></span></td>
                                    <td><span class="badge badge-status-<?= strtolower(str_replace(' ', '-', $r['status'])) ?>"><?= e($r['status']) ?></span></td>
                                    <td>
                                        <?php if (!empty($r['teknisi_nama'])): ?>
                                            <div><strong><?= e($r['teknisi_nama']) ?></strong></div>
                                            <span class="text-xs text-muted"><?= !empty($r['jadwal_kunjungan']) ? date('d M H:i', strtotime($r['jadwal_kunjungan'])) : 'Segera' ?></span>
                                        <?php else: ?>
                                            <span class="text-muted">Belum ada</span>
                                        <?php endif; ?>
                                    </td>
                                    <td>
                                        <a href="<?= BASE_URL ?>pengelola/laporan-detail.php?id=<?= $r['id'] ?>" class="btn btn-sm btn-primary">Buka & Proses</a>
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
