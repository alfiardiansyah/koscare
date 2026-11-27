<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('teknisi');

$user = current_user();
$report_id = (int)($_GET['id'] ?? 0);

$stmt = $pdo->prepare("SELECT r.*, u.nama_lengkap as nama_penghuni, u.nomor_telepon as penghuni_telp, c.nama as kategori_nama 
    FROM reports r 
    JOIN users u ON r.user_id = u.id 
    JOIN categories c ON r.kategori_id = c.id 
    WHERE r.id = ? AND r.teknisi_id = ? LIMIT 1");
$stmt->execute([$report_id, $user['id']]);
$task = $stmt->fetch();

if (!$task) {
    die("<div style='padding:50px; text-align:center;'><h2>Tugas Tidak Ditemukan</h2><p><a href='" . BASE_URL . "teknisi/dashboard.php'>Kembali ke Dashboard</a></p></div>");
}

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    
    if ($action === 'mulai_kerja') {
        $stmt = $pdo->prepare("UPDATE reports SET status = 'Sedang dikerjakan' WHERE id = ?");
        $stmt->execute([$report_id]);
        
        $stmtHist = $pdo->prepare("INSERT INTO report_status_history (report_id, user_id, status, catatan) VALUES (?, ?, 'Sedang dikerjakan', 'Teknisi telah tiba di lokasi dan memulai perbaikan fisik.')");
        $stmtHist->execute([$report_id, $user['id']]);
        
        add_notification($pdo, $task['user_id'], 'Perbaikan Sedang Dikerjakan', "Teknisi sedang melakukan tindakan perbaikan tiket {$task['nomor_laporan']}", 'penghuni', $report_id);
        $message = 'Status pekerjaan diperbarui menjadi Sedang Dikerjakan.';
    } elseif ($action === 'selesaikan_kerja') {
        $catatan = trim($_POST['catatan_penyelesaian'] ?? '');
        if (empty($catatan)) {
            $error = 'Catatan pengerjaan fisik wajib diisi.';
        } else {
            $foto_selesai_path = null;
            if (isset($_FILES['foto_selesai']) && $_FILES['foto_selesai']['error'] === UPLOAD_ERR_OK) {
                $ext = strtolower(pathinfo($_FILES['foto_selesai']['name'], PATHINFO_EXTENSION));
                if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp'])) {
                    $fn = 'selesai_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
                    if (move_uploaded_file($_FILES['foto_selesai']['tmp_name'], UPLOAD_DIR . $fn)) {
                        $foto_selesai_path = 'uploads/' . $fn;
                    }
                }
            }

            $stmt = $pdo->prepare("UPDATE reports SET status = 'Selesai', catatan_penyelesaian = ?, foto_perbaikan_path = ?, tanggal_penyelesaian = NOW() WHERE id = ?");
            $stmt->execute([$catatan, $foto_selesai_path, $report_id]);

            $stmtHist = $pdo->prepare("INSERT INTO report_status_history (report_id, user_id, status, catatan) VALUES (?, ?, 'Selesai', ?)");
            $stmtHist->execute([$report_id, $user['id'], "Pekerjaan fisik selesai diperbaiki. Catatan: $catatan"]);

            add_notification($pdo, $task['user_id'], 'Laporan Selesai Diperbaiki! 🎉', "Fasilitas Anda pada tiket {$task['nomor_laporan']} telah selesai diperbaiki.", 'penghuni', $report_id);
            add_notification($pdo, 1, 'Laporan Diselesaikan Teknisi', "Teknisi {$user['nama_lengkap']} menyelesaikan tiket {$task['nomor_laporan']}", 'pengelola', $report_id);

            $message = 'Pekerjaan perbaikan berhasil ditandai Selesai!';
        }
    }
    
    // Refresh task
    $stmt = $pdo->prepare("SELECT r.*, u.nama_lengkap as nama_penghuni, u.nomor_telepon as penghuni_telp, c.nama as kategori_nama 
        FROM reports r JOIN users u ON r.user_id = u.id JOIN categories c ON r.kategori_id = c.id WHERE r.id = ? LIMIT 1");
    $stmt->execute([$report_id]);
    $task = $stmt->fetch();
}

$page_title = 'Detail Tugas ' . $task['nomor_laporan'];
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <a href="<?= BASE_URL ?>teknisi/dashboard.php" class="text-sm text-muted">← Kembali ke Daftar Tugas</a>
                <h2 class="mt-1"><?= e($task['judul']) ?></h2>
                <div class="meta-row mt-1">
                    <strong class="text-mono"><?= e($task['nomor_laporan']) ?></strong>
                    <span>·</span>
                    <span>Kamar <?= e($task['nomor_kamar']) ?> (<?= e($task['lokasi']) ?>)</span>
                    <span>·</span>
                    <span>Penghuni: <?= e($task['nama_penghuni']) ?> (WA: <?= e($task['penghuni_telp']) ?>)</span>
                </div>
            </div>
            <div>
                <span class="badge badge-status-<?= strtolower(str_replace(' ', '-', $task['status'])) ?>" style="font-size: 14px; padding: 6px 14px;">
                    <?= e($task['status']) ?>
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
                    <h3>Detail Kerusakan dari Penghuni</h3>
                    <p class="mt-2 text-prewrap"><?= e($task['deskripsi']) ?></p>

                    <?php if (!empty($task['foto_path'])): ?>
                        <div class="mt-3">
                            <span class="text-sm text-muted block mb-1">Foto Kondisi Kerusakan:</span>
                            <img src="<?= BASE_URL . e($task['foto_path']) ?>" alt="Foto" style="max-height: 250px; border-radius: 12px; border: 1px solid #cbd5e1;">
                        </div>
                    <?php endif; ?>
                </div>

                <!-- Action Box Teknisi -->
                <div class="card mt-4">
                    <h3>Status Pengerjaan</h3>

                    <?php if ($task['status'] === 'Dijadwalkan'): ?>
                        <div class="mt-3 p-3 bg-white border rounded">
                            <p class="text-sm text-muted">Tekan tombol di bawah jika Anda sudah tiba di lokasi kos dan mulai melakukan penanganan.</p>
                            <form method="POST" action="" class="mt-2">
                                <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                                <input type="hidden" name="action" value="mulai_kerja">
                                <button type="submit" class="btn btn-primary">Mulai Pengerjaan Fisik</button>
                            </form>
                        </div>
                    <?php elseif ($task['status'] === 'Sedang dikerjakan'): ?>
                        <div class="mt-3 p-3 bg-white border rounded">
                            <h4>Konfirmasi Penyelesaian Pekerjaan</h4>
                            <form method="POST" action="" enctype="multipart/form-data" class="app-form mt-2">
                                <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                                <input type="hidden" name="action" value="selesaikan_kerja">

                                <div class="form-group">
                                    <label for="catatan_penyelesaian">Catatan Tindakan Fisik & Sparepart yang Diganti</label>
                                    <textarea id="catatan_penyelesaian" name="catatan_penyelesaian" class="form-control" rows="3" placeholder="Contoh: Kran wastafel lama dibongkar, seal tape diganti dan kran baru kuningan telah dipasang rapat serta diuji alirannya lancar tanpa bocor." required></textarea>
                                </div>

                                <div class="form-group">
                                    <label for="foto_selesai">Unggah Foto Bukti Hasil Perbaikan Selesai (Opsional)</label>
                                    <input type="file" id="foto_selesai" name="foto_selesai" class="form-control" accept="image/*">
                                </div>

                                <button type="submit" class="btn btn-primary">✓ Tandai Pekerjaan Selesai</button>
                            </form>
                        </div>
                    <?php elseif ($task['status'] === 'Selesai'): ?>
                        <div class="mt-2 p-3 bg-success rounded text-success" style="background: #dcfce7; color: #166534;">
                            <strong>✓ Tugas ini telah tuntas diselesaikan pada <?= format_tgl_indo($task['tanggal_penyelesaian']) ?></strong>
                            <p class="mt-1 text-sm"><?= e($task['catatan_penyelesaian']) ?></p>
                        </div>
                    <?php endif; ?>
                </div>
            </div>

            <div>
                <div class="card">
                    <h3>Kontak Penghuni & Kos</h3>
                    <div class="mt-3 space-y-2 text-sm">
                        <div class="flex-between py-1 border-b">
                            <span class="text-muted">Nama:</span>
                            <strong><?= e($task['nama_penghuni']) ?></strong>
                        </div>
                        <div class="flex-between py-1 border-b">
                            <span class="text-muted">Kamar:</span>
                            <strong>Kamar <?= e($task['nomor_kamar']) ?></strong>
                        </div>
                        <div class="flex-between py-1 border-b">
                            <span class="text-muted">WhatsApp:</span>
                            <strong><?= e($task['penghuni_telp']) ?></strong>
                        </div>
                        <div class="flex-between py-1">
                            <span class="text-muted">Jadwal:</span>
                            <strong><?= !empty($task['jadwal_kunjungan']) ? format_tgl_indo($task['jadwal_kunjungan']) : 'Segera' ?></strong>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
