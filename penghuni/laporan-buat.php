<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('penghuni');

$user = current_user();
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    
    $judul       = trim($_POST['judul'] ?? '');
    $kategori_id = (int)($_POST['kategori_id'] ?? 0);
    $lokasi      = trim($_POST['lokasi'] ?? '');
    $urgensi     = $_POST['urgensi'] ?? 'sedang';
    $deskripsi   = trim($_POST['deskripsi'] ?? '');
    
    if (empty($judul) || empty($kategori_id) || empty($lokasi) || empty($deskripsi)) {
        $error = 'Judul masalah, kategori, lokasi spesifik, dan deskripsi kerusakan wajib diisi.';
    } else {
        $foto_path = null;
        if (isset($_FILES['foto']) && $_FILES['foto']['error'] === UPLOAD_ERR_OK) {
            $tmp_name = $_FILES['foto']['tmp_name'];
            $ext = strtolower(pathinfo($_FILES['foto']['name'], PATHINFO_EXTENSION));
            $allowed = ['jpg', 'jpeg', 'png', 'webp'];
            
            if (in_array($ext, $allowed)) {
                if (!is_dir(UPLOAD_DIR)) {
                    mkdir(UPLOAD_DIR, 0755, true);
                }
                $filename = 'laporan_' . date('Ymd_His') . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
                $dest = UPLOAD_DIR . $filename;
                if (move_uploaded_file($tmp_name, $dest)) {
                    $foto_path = 'uploads/' . $filename;
                }
            }
        }
        
        $nomor_laporan = 'KSC-' . date('Ymd') . '-' . rand(100, 999);
        
        $stmt = $pdo->prepare("INSERT INTO reports 
            (nomor_laporan, user_id, kategori_id, lokasi, nomor_kamar, judul, deskripsi, urgensi, foto_path, status, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Menunggu', NOW())");
        $stmt->execute([$nomor_laporan, $user['id'], $kategori_id, $lokasi, $user['nomor_kamar'], $judul, $deskripsi, $urgensi, $foto_path]);
        $report_id = $pdo->lastInsertId();
        
        $stmtHist = $pdo->prepare("INSERT INTO report_status_history (report_id, user_id, status, catatan, created_at) VALUES (?, ?, 'Menunggu', 'Laporan berhasil dibuat penghuni.', NOW())");
        $stmtHist->execute([$report_id, $user['id']]);
        
        log_activity($pdo, $user['id'], 'Buat Laporan', "Membuat laporan $nomor_laporan ($judul)");
        add_notification($pdo, 1, '⚠️ Laporan Kerusakan Baru', "Penghuni kamar {$user['nomor_kamar']} melaporkan: $judul", 'pengelola', $report_id);
        
        header("Location: " . BASE_URL . "penghuni/laporan-detail.php?id=" . $report_id . "&msg=created");
        exit;
    }
}

$stmt = $pdo->query("SELECT * FROM categories WHERE status_aktif = 1 ORDER BY nama ASC");
$categories = $stmt->fetchAll();

$page_title = 'Buat Laporan Kerusakan';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header">
            <h2>Formulir Laporan Kerusakan Fasilitas</h2>
            <p class="text-muted">Isi detail kendala fasilitas kamar atau area umum kos Anda dengan lengkap agar dapat segera diverifikasi pengelola.</p>
        </div>

        <?php if (!empty($error)): ?>
            <div class="alert alert-danger"><?= e($error) ?></div>
        <?php endif; ?>

        <div class="card" style="max-width: 760px;">
            <form method="POST" action="" enctype="multipart/form-data" class="app-form">
                <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">

                <div class="form-group">
                    <label for="judul">Judul Masalah Kerusakan</label>
                    <input type="text" id="judul" name="judul" class="form-control" placeholder="Contoh: Keran wastafel bocor / Lampu kamar mandi mati" value="<?= e($_POST['judul'] ?? '') ?>" required autofocus>
                </div>

                <div class="grid-2">
                    <div class="form-group">
                        <label for="kategori_id">Kategori Kerusakan</label>
                        <select id="kategori_id" name="kategori_id" class="form-control" required>
                            <option value="">-- Pilih Kategori --</option>
                            <?php foreach ($categories as $cat): ?>
                                <option value="<?= $cat['id'] ?>" <?= (($_POST['kategori_id'] ?? '') == $cat['id']) ? 'selected' : '' ?>>
                                    <?= e($cat['nama']) ?>
                                </option>
                            <?php endforeach; ?>
                        </select>
                    </div>

                    <div class="form-group">
                        <label for="urgensi">Tingkat Urgensi</label>
                        <select id="urgensi" name="urgensi" class="form-control" required>
                            <option value="rendah">Rendah (Dapat ditangani saat jadwal senggang)</option>
                            <option value="sedang" selected>Sedang (Perlu dicek dalam kurun waktu 1x24 jam)</option>
                            <option value="tinggi">Tinggi (Mengganggu kenyamanan aktivitas sehari-hari)</option>
                            <option value="darurat">Darurat (Korsleting listrik, bau hangus, pipa pecah banjir)</option>
                        </select>
                    </div>
                </div>

                <div class="form-group">
                    <label for="lokasi">Lokasi Spesifik</label>
                    <input type="text" id="lokasi" name="lokasi" class="form-control" placeholder="Contoh: Kamar Mandi Kamar 204 / Dinding Dekat Ranjang" value="<?= e($_POST['lokasi'] ?? ('Kamar ' . $user['nomor_kamar'])) ?>" required>
                </div>

                <div class="form-group">
                    <label for="deskripsi">Deskripsi Detail Masalah Kerusakan</label>
                    <textarea id="deskripsi" name="deskripsi" class="form-control" rows="4" placeholder="Jelaskan sejak kapan terjadi, ciri-ciri bunyi/tetesan, atau kondisi terkini..." required><?= e($_POST['deskripsi'] ?? '') ?></textarea>
                </div>

                <div class="form-group">
                    <label for="foto">Unggah Foto Kondisi Kerusakan (Opsional tapi Direkomendasikan)</label>
                    <input type="file" id="foto" name="foto" class="form-control" accept="image/*" onchange="previewImage(this, 'previewContainer')">
                    <div id="previewContainer" class="mt-2"></div>
                </div>

                <div class="form-actions mt-4 flex-between">
                    <a href="<?= BASE_URL ?>penghuni/dashboard.php" class="btn btn-outline">Batal</a>
                    <button type="submit" class="btn btn-primary">Kirimkan Laporan Sekarang</button>
                </div>
            </form>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
