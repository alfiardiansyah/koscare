<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    
    if ($action === 'tambah_kategori') {
        $nama = trim($_POST['nama'] ?? '');
        $deskripsi = trim($_POST['deskripsi'] ?? '');
        
        if (empty($nama)) {
            $error = 'Nama kategori wajib diisi.';
        } else {
            $stmt = $pdo->prepare("INSERT INTO categories (nama, deskripsi, status_aktif) VALUES (?, ?, 1)");
            $stmt->execute([$nama, $deskripsi]);
            $message = "Kategori $nama berhasil ditambahkan!";
        }
    }
}

$stmt = $pdo->query("SELECT c.*, COUNT(r.id) as total_laporan 
    FROM categories c 
    LEFT JOIN reports r ON c.id = r.kategori_id 
    GROUP BY c.id 
    ORDER BY c.nama ASC");
$categories = $stmt->fetchAll();

$page_title = 'Kategori Kerusakan Fasilitas';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Kategori Kerusakan Fasilitas</h2>
                <p class="text-muted">Kelola jenis-jenis klasifikasi masalah fasilitas kos untuk memudahkan penugasan teknisi.</p>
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
                    <h3>Daftar Kategori Fasilitas</h3>
                    <div class="table-responsive mt-3">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Nama Kategori</th>
                                    <th>Cakupan Contoh Masalah</th>
                                    <th>Jumlah Tiket</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($categories as $cat): ?>
                                    <tr>
                                        <td><strong><?= e($cat['nama']) ?></strong></td>
                                        <td><?= e($cat['deskripsi']) ?></td>
                                        <td><span class="badge"><?= (int)$cat['total_laporan'] ?> Laporan</span></td>
                                    </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div>
                <div class="card">
                    <h3>Tambah Kategori Baru</h3>
                    <form method="POST" action="" class="app-form mt-3">
                        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                        <input type="hidden" name="action" value="tambah_kategori">

                        <div class="form-group">
                            <label for="nama">Nama Kategori</label>
                            <input type="text" id="nama" name="nama" class="form-control" placeholder="Contoh: Keamanan & Pagar" required>
                        </div>

                        <div class="form-group">
                            <label for="deskripsi">Cakupan Deskripsi</label>
                            <textarea id="deskripsi" name="deskripsi" class="form-control" rows="3" placeholder="Pagar macet, gembok rusak, CCTV mati..."></textarea>
                        </div>

                        <button type="submit" class="btn btn-primary btn-block mt-2">Simpan Kategori</button>
                    </form>
                </div>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
