<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    
    if ($action === 'tambah_pengumuman') {
        $judul = trim($_POST['judul'] ?? '');
        $konten = trim($_POST['konten'] ?? '');
        $kategori = $_POST['kategori'] ?? 'Umum';
        $target = $_POST['target_role'] ?? 'semua';
        
        if (empty($judul) || empty($konten)) {
            $error = 'Judul dan isi pengumuman wajib diisi.';
        } else {
            $stmt = $pdo->prepare("INSERT INTO announcements (judul, konten, kategori, target_role, penulis, tanggal_publikasi, is_active) VALUES (?, ?, ?, ?, ?, CURDATE(), 1)");
            $stmt->execute([$judul, $konten, $kategori, $target, $_SESSION['user']['nama_lengkap']]);
            $message = 'Pengumuman resmi berhasil diterbitkan ke penghuni!';
        }
    } elseif ($action === 'hapus_pengumuman') {
        $id = (int)($_POST['id'] ?? 0);
        $stmt = $pdo->prepare("DELETE FROM announcements WHERE id = ?");
        $stmt->execute([$id]);
        $message = 'Pengumuman berhasil dihapus.';
    }
}

$stmt = $pdo->query("SELECT * FROM announcements ORDER BY created_at DESC");
$announcements = $stmt->fetchAll();

$page_title = 'Papan Pengumuman Resmi';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Papan Pengumuman Resmi</h2>
                <p class="text-muted">Publikasikan informasi pemeliharaan rutin, jadwal operasional, atau pengumuman darurat.</p>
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
                    <h3>Daftar Pengumuman Aktif</h3>
                    <div class="announcements-list mt-3">
                        <?php if (empty($announcements)): ?>
                            <p class="text-muted">Belum ada pengumuman yang diterbitkan.</p>
                        <?php else: ?>
                            <?php foreach ($announcements as $an): ?>
                                <div class="card border mb-3 p-3">
                                    <div class="flex-between">
                                        <div>
                                            <span class="badge badge-sm badge-info"><?= e($an['kategori']) ?></span>
                                            <span class="text-xs text-muted ml-2">Target: <?= ucfirst(e($an['target_role'])) ?></span>
                                            <h4 class="mt-1"><?= e($an['judul']) ?></h4>
                                        </div>
                                        <form method="POST" action="" onsubmit="return confirm('Hapus pengumuman ini?');">
                                            <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                                            <input type="hidden" name="action" value="hapus_pengumuman">
                                            <input type="hidden" name="id" value="<?= (int)$an['id'] ?>">
                                            <button type="submit" class="btn btn-sm btn-outline text-danger">Hapus</button>
                                        </form>
                                    </div>
                                    <p class="mt-2 text-sm text-prewrap"><?= e($an['konten']) ?></p>
                                    <div class="text-xs text-muted mt-2">
                                        Diterbitkan oleh <?= e($an['penulis']) ?> · <?= format_tgl_indo($an['created_at']) ?>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </div>
                </div>
            </div>

            <div>
                <div class="card">
                    <h3>Terbitkan Pengumuman Baru</h3>
                    <form method="POST" action="" class="app-form mt-3">
                        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                        <input type="hidden" name="action" value="tambah_pengumuman">

                        <div class="form-group">
                            <label for="judul">Judul Pengumuman</label>
                            <input type="text" id="judul" name="judul" class="form-control" placeholder="Contoh: Pemeliharaan Pipa Air Bersih" required>
                        </div>

                        <div class="form-group">
                            <label for="kategori">Kategori</label>
                            <select id="kategori" name="kategori" class="form-control">
                                <option value="Umum">Umum</option>
                                <option value="Pemeliharaan">Pemeliharaan</option>
                                <option value="Darurat">Darurat</option>
                                <option value="Info Pembayaran">Info Pembayaran</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="target_role">Target Penerima</label>
                            <select id="target_role" name="target_role" class="form-control">
                                <option value="semua">Semua (Penghuni & Teknisi)</option>
                                <option value="penghuni">Khusus Penghuni</option>
                                <option value="teknisi">Khusus Teknisi</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="konten">Isi Pengumuman</label>
                            <textarea id="konten" name="konten" class="form-control" rows="4" placeholder="Tuliskan detail pengumuman yang jelas..." required></textarea>
                        </div>

                        <button type="submit" class="btn btn-primary btn-block mt-2">Terbitkan Sekarang</button>
                    </form>
                </div>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
