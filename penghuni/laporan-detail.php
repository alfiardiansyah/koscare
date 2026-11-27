<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('penghuni');

$user = current_user();
$report_id = (int)($_GET['id'] ?? 0);

$stmt = $pdo->prepare("SELECT r.*, c.nama as kategori_nama, t.nama_lengkap as teknisi_nama, t.nomor_telepon as teknisi_telp 
    FROM reports r 
    JOIN categories c ON r.kategori_id = c.id 
    LEFT JOIN users t ON r.teknisi_id = t.id 
    WHERE r.id = ? AND r.user_id = ? LIMIT 1");
$stmt->execute([$report_id, $user['id']]);
$report = $stmt->fetch();

if (!$report) {
    die("<div style='padding:50px; text-align:center;'><h2>Laporan Tidak Ditemukan</h2><p><a href='" . BASE_URL . "penghuni/laporan-saya.php'>Kembali ke Daftar Laporan</a></p></div>");
}

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    
    if ($action === 'tambah_komentar') {
        $pesan = trim($_POST['pesan'] ?? '');
        if (!empty($pesan)) {
            $stmt = $pdo->prepare("INSERT INTO report_comments (report_id, user_id, pesan, created_at) VALUES (?, ?, ?, NOW())");
            $stmt->execute([$report_id, $user['id'], $pesan]);
            
            add_notification($pdo, 1, 'Tanggapan Penghuni Baru', "Penghuni kamar {$user['nomor_kamar']} menanggapi laporan {$report['nomor_laporan']}", 'pengelola', $report_id);
            $message = 'Tanggapan Anda berhasil dikirimkan.';
        }
    } elseif ($action === 'kirim_rating') {
        $bintang = (int)($_POST['rating'] ?? 5);
        $ulasan = trim($_POST['ulasan'] ?? '');
        
        $stmt = $pdo->prepare("INSERT INTO service_ratings (report_id, user_id, teknisi_id, rating, ulasan, created_at) VALUES (?, ?, ?, ?, ?, NOW()) 
            ON DUPLICATE KEY UPDATE rating = VALUES(rating), ulasan = VALUES(ulasan)");
        $stmt->execute([$report_id, $user['id'], $report['teknisi_id'], $bintang, $ulasan]);
        $message = 'Terima kasih! Ulasan dan penilaian layanan Anda berhasil disimpan.';
    }
}

// Ambil rating jika ada
$stmtRating = $pdo->prepare("SELECT * FROM service_ratings WHERE report_id = ? LIMIT 1");
$stmtRating->execute([$report_id]);
$currentRating = $stmtRating->fetch();

// Komentar
$stmt = $pdo->prepare("SELECT c.*, u.nama_lengkap as nama_user, u.role as role_user 
    FROM report_comments c 
    JOIN users u ON c.user_id = u.id 
    WHERE c.report_id = ? 
    ORDER BY c.created_at ASC");
$stmt->execute([$report_id]);
$comments = $stmt->fetchAll();

// Timeline
$stmt = $pdo->prepare("SELECT h.*, u.nama_lengkap as nama_user, u.role as role_user 
    FROM report_status_history h 
    JOIN users u ON h.user_id = u.id 
    WHERE h.report_id = ? 
    ORDER BY h.created_at ASC");
$stmt->execute([$report_id]);
$history = $stmt->fetchAll();

$page_title = 'Detail Laporan ' . $report['nomor_laporan'];
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <a href="<?= BASE_URL ?>penghuni/laporan-saya.php" class="text-sm text-muted">← Kembali ke Daftar Laporan</a>
                <h2 class="mt-1"><?= e($report['judul']) ?></h2>
                <div class="meta-row mt-1">
                    <span class="text-mono font-bold"><?= e($report['nomor_laporan']) ?></span>
                    <span>·</span>
                    <span>Kategori: <?= e($report['kategori_nama']) ?></span>
                    <span>·</span>
                    <span>Lokasi: <?= e($report['lokasi']) ?></span>
                </div>
            </div>
            <div>
                <span class="badge badge-status-<?= strtolower(str_replace(' ', '-', $report['status'])) ?>" style="font-size: 14px; padding: 6px 14px;">
                    <?= e($report['status']) ?>
                </span>
            </div>
        </div>

        <?php if (!empty($message)): ?>
            <div class="alert alert-success"><?= e($message) ?></div>
        <?php endif; ?>

        <div class="grid-3 mt-4">
            <div class="col-span-2">
                <div class="card">
                    <h3>Deskripsi Kerusakan</h3>
                    <p class="mt-2 text-prewrap"><?= e($report['deskripsi']) ?></p>

                    <?php if (!empty($report['foto_path'])): ?>
                        <div class="mt-3">
                            <span class="text-sm text-muted block mb-1">Foto Kondisi Kerusakan Awal:</span>
                            <img src="<?= BASE_URL . e($report['foto_path']) ?>" alt="Foto Kerusakan" class="img-preview-zoom" style="max-height: 250px; border-radius: 12px; border: 1px solid #cbd5e1;">
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Informasi Teknisi & Jadwal Kunjungan -->
                <?php if (!empty($report['teknisi_nama'])): ?>
                    <div class="card mt-4" style="background: #eff6ff; border-color: #bfdbfe;">
                        <h3 style="color: #1e40af;">Petugas Teknisi Ditugaskan</h3>
                        <p class="mt-1"><strong>Nama Teknisi:</strong> <?= e($report['teknisi_nama']) ?></p>
                        <?php if (!empty($report['jadwal_kunjungan'])): ?>
                            <p class="mt-1"><strong>Estimasi Kunjungan:</strong> <?= format_tgl_indo($report['jadwal_kunjungan']) ?></p>
                        <?php endif; ?>
                        <?php if (!empty($report['catatan_pengelola'])): ?>
                            <p class="mt-1 text-sm text-muted"><strong>Catatan Pengelola:</strong> <?= e($report['catatan_pengelola']) ?></p>
                        <?php endif; ?>
                    </div>
                <?php endif; ?>

                <!-- Dokumentasi Penyelesaian -->
                <?php if ($report['status'] === 'Selesai'): ?>
                    <div class="card border-success mt-4">
                        <h3 class="text-success">Perbaikan Selesai Dilakukan</h3>
                        <p class="mt-1"><strong>Tanggal Selesai:</strong> <?= format_tgl_indo($report['tanggal_penyelesaian']) ?></p>
                        <div class="p-3 bg-muted rounded mt-2">
                            <strong>Catatan Pekerjaan Fisik Teknisi:</strong>
                            <p><?= e($report['catatan_penyelesaian'] ?? 'Perbaikan telah selesai diperiksa dan berfungsi baik.') ?></p>
                        </div>

                        <!-- Form Penilaian Layanan -->
                        <div class="mt-4 pt-3 border-t">
                            <h4>Penilaian Layanan & Ulasan Anda</h4>
                            <?php if ($currentRating): ?>
                                <div class="mt-2 p-3 bg-amber-50 rounded" style="background: #fffbeb; border: 1px solid #fde68a;">
                                    <span style="color: #d97706; font-size: 18px;">★ <?= (int)$currentRating['rating'] ?>/5 Bintang</span>
                                    <p class="text-sm mt-1"><?= e($currentRating['ulasan']) ?></p>
                                </div>
                            <?php else: ?>
                                <form method="POST" action="" class="mt-2">
                                    <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                                    <input type="hidden" name="action" value="kirim_rating">

                                    <div class="form-group">
                                        <label>Beri Bintang Kepuasan (1-5)</label>
                                        <select name="rating" class="form-control" style="max-width: 160px;">
                                            <option value="5">★★★★★ (5 - Sangat Puas)</option>
                                            <option value="4">★★★★☆ (4 - Puas)</option>
                                            <option value="3">★★★☆☆ (3 - Cukup)</option>
                                            <option value="2">★★☆☆☆ (2 - Kurang Puas)</option>
                                            <option value="1">★☆☆☆☆ (1 - Sangat Kecewa)</option>
                                        </select>
                                    </div>

                                    <div class="form-group">
                                        <label for="ulasan">Ulasan Anda (Opsional)</label>
                                        <textarea id="ulasan" name="ulasan" class="form-control" rows="2" placeholder="Tuliskan pengalaman Anda terhadap kecepatan dan hasil perbaikan teknisi..."></textarea>
                                    </div>

                                    <button type="submit" class="btn btn-primary btn-sm">Kirim Penilaian</button>
                                </form>
                            <?php endif; ?>
                        </div>
                    </div>
                <?php elseif ($report['status'] === 'Ditolak'): ?>
                    <div class="card border-danger mt-4">
                        <h3 class="text-danger">Laporan Ditolak</h3>
                        <p class="mt-2"><strong>Alasan Penolakan:</strong> <?= e($report['alasan_penolakan']) ?></p>
                    </div>
                <?php endif; ?>

                <!-- Komunikasi Tanggapan -->
                <div class="card mt-4">
                    <h3>Komunikasi & Catatan Tanggapan</h3>
                    <div class="comments-list mt-3">
                        <?php if (empty($comments)): ?>
                            <p class="text-muted text-sm">Belum ada pesan dalam riwayat diskusi ini.</p>
                        <?php else: ?>
                            <?php foreach ($comments as $c): ?>
                                <div class="comment-item <?= $c['user_id'] == $user['id'] ? 'mine' : 'theirs' ?>">
                                    <div class="comment-head">
                                        <strong><?= e($c['nama_user']) ?> (<?= ucfirst($c['role_user']) ?>)</strong>
                                        <span class="text-xs text-muted"><?= format_tgl_indo($c['created_at']) ?></span>
                                    </div>
                                    <p class="mt-1"><?= nl2br(e($c['pesan'])) ?></p>
                                </div>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </div>

                    <?php if ($report['status'] !== 'Selesai' && $report['status'] !== 'Ditolak'): ?>
                        <form method="POST" action="" class="mt-3">
                            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                            <input type="hidden" name="action" value="tambah_komentar">
                            <div class="form-group">
                                <label for="pesan">Kirim Tanggapan ke Pengelola / Teknisi</label>
                                <textarea id="pesan" name="pesan" class="form-control" rows="2" placeholder="Tuliskan konfirmasi waktu luang di kamar atau pertanyaan Anda..." required></textarea>
                            </div>
                            <button type="submit" class="btn btn-primary btn-sm">Kirim Pesan</button>
                        </form>
                    <?php endif; ?>
                </div>
            </div>

            <!-- Timeline Status -->
            <div>
                <div class="card">
                    <h3>Tahapan Status Penanganan</h3>
                    <div class="timeline mt-3">
                        <?php foreach ($history as $h): ?>
                            <div class="timeline-item">
                                <div class="timeline-dot"></div>
                                <div class="timeline-content">
                                    <span class="timeline-status badge badge-sm badge-status-<?= strtolower(str_replace(' ', '-', $h['status'])) ?>"><?= e($h['status']) ?></span>
                                    <div class="timeline-user text-xs text-muted mt-1">Oleh: <?= e($h['nama_user']) ?> (<?= ucfirst($h['role_user']) ?>)</div>
                                    <?php if (!empty($h['catatan'])): ?>
                                        <p class="timeline-note mt-1 text-sm"><?= e($h['catatan']) ?></p>
                                    <?php endif; ?>
                                    <span class="timeline-time text-xs text-muted"><?= format_tgl_indo($h['created_at']) ?></span>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    </div>
                </div>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
