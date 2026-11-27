<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$user = current_user();
$report_id = (int)($_GET['id'] ?? 0);

$stmt = $pdo->prepare("SELECT r.*, u.nama_lengkap as nama_pelapor, u.nomor_telepon as pelapor_telp, 
                              c.nama as kategori_nama, t.nama_lengkap as teknisi_nama 
    FROM reports r 
    JOIN users u ON r.user_id = u.id 
    JOIN categories c ON r.kategori_id = c.id 
    LEFT JOIN users t ON r.teknisi_id = t.id 
    WHERE r.id = ? LIMIT 1");
$stmt->execute([$report_id]);
$report = $stmt->fetch();

if (!$report) {
    die("<div style='padding:50px; text-align:center;'><h2>Laporan Tidak Ditemukan</h2><p><a href='" . BASE_URL . "pengelola/laporan.php'>Kembali ke Daftar Laporan</a></p></div>");
}

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    
    if ($action === 'verifikasi') {
        $stmt = $pdo->prepare("UPDATE reports SET status = 'Diverifikasi' WHERE id = ?");
        $stmt->execute([$report_id]);
        
        $stmtHist = $pdo->prepare("INSERT INTO report_status_history (report_id, user_id, status, catatan) VALUES (?, ?, 'Diverifikasi', 'Laporan telah diverifikasi oleh pengelola.')");
        $stmtHist->execute([$report_id, $user['id']]);
        
        add_notification($pdo, $report['user_id'], 'Laporan Diverifikasi', "Laporan {$report['nomor_laporan']} telah diverifikasi pengelola.", 'penghuni', $report_id);
        $message = 'Laporan berhasil diverifikasi.';
    } elseif ($action === 'jadwalkan_teknisi') {
        $teknisi_id = (int)($_POST['teknisi_id'] ?? 0);
        $jadwal = $_POST['jadwal_kunjungan'] ?? null;
        $catatan = trim($_POST['catatan_pengelola'] ?? '');
        
        if (empty($teknisi_id)) {
            $error = 'Pilih petugas teknisi terlebih dahulu.';
        } else {
            $stmt = $pdo->prepare("UPDATE reports SET status = 'Dijadwalkan', teknisi_id = ?, jadwal_kunjungan = ?, catatan_pengelola = ?, tanggal_penugasan = NOW() WHERE id = ?");
            $stmt->execute([$teknisi_id, $jadwal, $catatan, $report_id]);
            
            $stmtHist = $pdo->prepare("INSERT INTO report_status_history (report_id, user_id, status, catatan) VALUES (?, ?, 'Dijadwalkan', ?)");
            $stmtHist->execute([$report_id, $user['id'], "Ditugaskan ke teknisi dengan jadwal: $jadwal. Catatan: $catatan"]);
            
            add_notification($pdo, $teknisi_id, 'Pekerjaan Baru Ditugaskan', "Anda ditugaskan memeriksa kerusakan di Kamar {$report['nomor_kamar']}", 'teknisi', $report_id);
            add_notification($pdo, $report['user_id'], 'Jadwal Teknisi Ditetapkan', "Teknisi dijadwalkan datang untuk tiket {$report['nomor_laporan']}", 'penghuni', $report_id);
            $message = 'Teknisi dan jadwal kunjungan berhasil ditetapkan.';
        }
    } elseif ($action === 'tolak_laporan') {
        $alasan = trim($_POST['alasan_penolakan'] ?? '');
        if (empty($alasan)) {
            $error = 'Alasan penolakan laporan wajib diisi.';
        } else {
            $stmt = $pdo->prepare("UPDATE reports SET status = 'Ditolak', alasan_penolakan = ? WHERE id = ?");
            $stmt->execute([$alasan, $report_id]);
            
            $stmtHist = $pdo->prepare("INSERT INTO report_status_history (report_id, user_id, status, catatan) VALUES (?, ?, 'Ditolak', ?)");
            $stmtHist->execute([$report_id, $user['id'], "Laporan ditolak. Alasan: $alasan"]);
            
            add_notification($pdo, $report['user_id'], 'Laporan Ditolak', "Laporan {$report['nomor_laporan']} ditolak: $alasan", 'penghuni', $report_id);
            $message = 'Laporan telah ditolak.';
        }
    } elseif ($action === 'tambah_komentar') {
        $pesan = trim($_POST['pesan'] ?? '');
        if (!empty($pesan)) {
            $stmt = $pdo->prepare("INSERT INTO report_comments (report_id, user_id, pesan) VALUES (?, ?, ?)");
            $stmt->execute([$report_id, $user['id'], $pesan]);
            add_notification($pdo, $report['user_id'], 'Tanggapan Pengelola', "Pengelola menanggapi tiket {$report['nomor_laporan']}", 'penghuni', $report_id);
            $message = 'Pesan tanggapan berhasil dikirim.';
        }
    }
    
    // Refresh data
    $stmt = $pdo->prepare("SELECT r.*, u.nama_lengkap as nama_pelapor, u.nomor_telepon as pelapor_telp, 
                                  c.nama as kategori_nama, t.nama_lengkap as teknisi_nama 
        FROM reports r 
        JOIN users u ON r.user_id = u.id 
        JOIN categories c ON r.kategori_id = c.id 
        LEFT JOIN users t ON r.teknisi_id = t.id 
        WHERE r.id = ? LIMIT 1");
    $stmt->execute([$report_id]);
    $report = $stmt->fetch();
}

$teknisi_list = $pdo->query("SELECT * FROM users WHERE role = 'teknisi' AND status_aktif = 1 ORDER BY nama_lengkap ASC")->fetchAll();

$stmt = $pdo->prepare("SELECT c.*, u.nama_lengkap as nama_user, u.role as role_user FROM report_comments c JOIN users u ON c.user_id = u.id WHERE c.report_id = ? ORDER BY c.created_at ASC");
$stmt->execute([$report_id]);
$comments = $stmt->fetchAll();

$stmt = $pdo->prepare("SELECT h.*, u.nama_lengkap as nama_user, u.role as role_user FROM report_status_history h JOIN users u ON h.user_id = u.id WHERE h.report_id = ? ORDER BY h.created_at ASC");
$stmt->execute([$report_id]);
$history = $stmt->fetchAll();

$page_title = 'Proses Laporan ' . $report['nomor_laporan'];
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <a href="<?= BASE_URL ?>pengelola/laporan.php" class="text-sm text-muted">← Kembali ke Daftar Laporan</a>
                <h2 class="mt-1"><?= e($report['judul']) ?></h2>
                <div class="meta-row mt-1">
                    <strong class="text-mono"><?= e($report['nomor_laporan']) ?></strong>
                    <span>·</span>
                    <span>Pelapor: <?= e($report['nama_pelapor']) ?> (Kamar <?= e($report['nomor_kamar']) ?>)</span>
                    <span>·</span>
                    <span>Kategori: <?= e($report['kategori_nama']) ?></span>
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
        <?php if (!empty($error)): ?>
            <div class="alert alert-danger"><?= e($error) ?></div>
        <?php endif; ?>

        <div class="grid-3 mt-4">
            <div class="col-span-2">
                <div class="card">
                    <h3>Deskripsi Kerusakan Fisik</h3>
                    <p class="mt-2 text-prewrap"><?= e($report['deskripsi']) ?></p>

                    <?php if (!empty($report['foto_path'])): ?>
                        <div class="mt-3">
                            <span class="text-sm text-muted block mb-1">Foto Bukti Kerusakan Awal:</span>
                            <img src="<?= BASE_URL . e($report['foto_path']) ?>" alt="Foto" style="max-height: 250px; border-radius: 12px; border: 1px solid #cbd5e1;">
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Panel Aksi Pengelola -->
                <div class="card mt-4" style="background: #fafaf9; border-color: #d6d3d1;">
                    <h3>Tindakan Pengelola (Perubahan Status)</h3>

                    <?php if ($report['status'] === 'Menunggu'): ?>
                        <div class="flex-gap mt-3">
                            <form method="POST" action="">
                                <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                                <input type="hidden" name="action" value="verifikasi">
                                <button type="submit" class="btn btn-primary">✓ Verifikasi Laporan Ini</button>
                            </form>

                            <button type="button" class="btn btn-outline text-danger" onclick="document.getElementById('rejectBox').style.display='block'">✕ Tolak Laporan</button>
                        </div>
                    <?php endif; ?>

                    <?php if (in_array($report['status'], ['Menunggu', 'Diverifikasi', 'Dijadwalkan'])): ?>
                        <form method="POST" action="" class="mt-3 p-3 bg-white border rounded">
                            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                            <input type="hidden" name="action" value="jadwal_teknisi">
                            <input type="hidden" name="action" value="jadwakan_teknisi">
                            <input type="hidden" name="action" value="jadwakan_teknisi">
                            <input type="hidden" name="action" value="jadwalkan_teknisi">

                            <h4>Tetapkan Teknisi & Jadwal Kunjungan</h4>
                            <div class="grid-2 mt-2">
                                <div class="form-group">
                                    <label>Pilih Teknisi</label>
                                    <select name="teknisi_id" class="form-control" required>
                                        <option value="">-- Pilih Teknisi --</option>
                                        <?php foreach ($teknisi_list as $t): ?>
                                            <option value="<?= $t['id'] ?>" <?= $report['teknisi_id'] == $t['id'] ? 'selected' : '' ?>>
                                                <?= e($t['nama_lengkap']) ?> (<?= e($t['keahlian']) ?>)
                                            </option>
                                        <?php endforeach; ?>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Jadwal Estimasi Datang</label>
                                    <input type="datetime-local" name="jadwal_kunjungan" class="form-control" value="<?= !empty($report['jadwal_kunjungan']) ? date('Y-m-d\TH:i', strtotime($report['jadwal_kunjungan'])) : '' ?>" required>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Instruksi / Catatan untuk Teknisi & Penghuni</label>
                                <textarea name="catatan_pengelola" class="form-control" rows="2" placeholder="Contoh: Bawa cadangan kran drat kuningan dan seal tape..."><?= e($report['catatan_pengelola'] ?? '') ?></textarea>
                            </div>
                            <button type="submit" class="btn btn-primary btn-sm">Tugaskan Teknisi & Jadwalkan</button>
                        </form>
                    <?php endif; ?>

                    <div id="rejectBox" style="display:none;" class="mt-3 p-3 bg-white border border-danger rounded">
                        <form method="POST" action="">
                            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                            <input type="hidden" name="action" value="tolak_laporan">
                            <div class="form-group">
                                <label class="text-danger font-bold">Alasan Penolakan Wajib</label>
                                <textarea name="alasan_penolakan" class="form-control" rows="2" placeholder="Tuliskan alasan penolakan secara jelas dan sopan..." required></textarea>
                            </div>
                            <div class="flex-gap">
                                <button type="submit" class="btn btn-danger btn-sm">Konfirmasi Tolak</button>
                                <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('rejectBox').style.display='none'">Batal</button>
                            </div>
                        </form>
                    </div>
                </div>

                <!-- Hasil Selesai -->
                <?php if ($report['status'] === 'Selesai'): ?>
                    <div class="card border-success mt-4">
                        <h3 class="text-success">Laporan Selesai Ditangani</h3>
                        <p class="mt-1"><strong>Dikerjakan oleh:</strong> <?= e($report['teknisi_nama'] ?? 'Tim Pengelola') ?></p>
                        <p class="mt-1"><strong>Waktu Selesai:</strong> <?= format_tgl_indo($report['tanggal_penyelesaian']) ?></p>
                        <div class="p-3 bg-muted rounded mt-2">
                            <strong>Catatan Fisik Pengerjaan Teknisi:</strong>
                            <p><?= e($report['catatan_penyelesaian'] ?? '-') ?></p>
                        </div>
                    </div>
                <?php endif; ?>

                <!-- Diskusi -->
                <div class="card mt-4">
                    <h3>Komunikasi / Catatan Tambahan</h3>
                    <div class="comments-list mt-3">
                        <?php if (empty($comments)): ?>
                            <p class="text-muted text-sm">Belum ada diskusi dalam tiket ini.</p>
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

                    <form method="POST" action="" class="mt-3">
                        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                        <input type="hidden" name="action" value="tambah_komentar">
                        <div class="form-group">
                            <label>Kirim Pesan ke Penghuni / Teknisi</label>
                            <textarea name="pesan" class="form-control" rows="2" placeholder="Tuliskan tanggapan atau konfirmasi..." required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-sm">Kirim Pesan</button>
                    </form>
                </div>
            </div>

            <!-- Timeline -->
            <div>
                <div class="card">
                    <h3>Riwayat Tahapan Status</h3>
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
