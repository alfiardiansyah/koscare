<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    
    if ($action === 'tambah_kamar') {
        $nomor = trim($_POST['nomor_kamar'] ?? '');
        $lantai = (int)($_POST['lantai'] ?? 1);
        $tipe = $_POST['tipe'] ?? 'Standard';
        $harga = (int)($_POST['harga_bulanan'] ?? 0);
        $fasilitas = trim($_POST['fasilitas'] ?? '');
        
        if (empty($nomor) || $harga <= 0) {
            $error = 'Nomor kamar dan harga bulanan wajib diisi dengan benar.';
        } else {
            try {
                $stmt = $pdo->prepare("INSERT INTO rooms (nomor_kamar, lantai, tipe, harga_bulanan, fasilitas, status) VALUES (?, ?, ?, ?, ?, 'tersedia')");
                $stmt->execute([$nomor, $lantai, $tipe, $harga, $fasilitas]);
                $message = "Kamar $nomor berhasil ditambahkan!";
            } catch (PDOException $e) {
                $error = 'Nomor kamar sudah terdaftar.';
            }
        }
    } elseif ($action === 'update_status') {
        $kamar_id = (int)($_POST['kamar_id'] ?? 0);
        $status_baru = $_POST['status_kamar'] ?? 'tersedia';
        $stmt = $pdo->prepare("UPDATE rooms SET status = ? WHERE id = ?");
        $stmt->execute([$status_baru, $kamar_id]);
        $message = 'Status kamar berhasil diperbarui.';
    }
}

$stmt = $pdo->query("SELECT r.*, u.nama_lengkap as nama_penghuni 
    FROM rooms r 
    LEFT JOIN users u ON r.penghuni_id = u.id 
    ORDER BY r.nomor_kamar ASC");
$rooms = $stmt->fetchAll();

$page_title = 'Manajemen Kamar Hunian';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Manajemen Kamar Hunian</h2>
                <p class="text-muted">Kelola ketersediaan kamar, tipe, fasilitas, dan penghuni terdaftar.</p>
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
                    <h3>Daftar Kamar Kos</h3>
                    <div class="table-responsive mt-3">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Nomor</th>
                                    <th>Lantai</th>
                                    <th>Tipe</th>
                                    <th>Harga / Bulan</th>
                                    <th>Penghuni</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($rooms as $km): ?>
                                    <tr>
                                        <td><strong><?= e($km['nomor_kamar']) ?></strong></td>
                                        <td>Lt. <?= (int)$km['lantai'] ?></td>
                                        <td><?= e($km['tipe']) ?></td>
                                        <td>Rp <?= number_format($km['harga_bulanan'], 0, ',', '.') ?></td>
                                        <td><?= !empty($km['nama_penghuni']) ? e($km['nama_penghuni']) : '<span class="text-muted">-</span>' ?></td>
                                        <td>
                                            <span class="badge badge-status-<?= e($km['status']) ?>">
                                                <?= ucfirst(e($km['status'])) ?>
                                            </span>
                                        </td>
                                        <td>
                                            <form method="POST" action="" style="display:inline;">
                                                <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                                                <input type="hidden" name="action" value="update_status">
                                                <input type="hidden" name="kamar_id" value="<?= (int)$km['id'] ?>">
                                                <select name="status_kamar" class="form-control" style="width: auto; display: inline-block; padding: 4px 8px; font-size: 12px;" onchange="this.form.submit()">
                                                    <option value="tersedia" <?= $km['status'] === 'tersedia' ? 'selected' : '' ?>>Tersedia</option>
                                                    <option value="terisi" <?= $km['status'] === 'terisi' ? 'selected' : '' ?>>Terisi</option>
                                                    <option value="pemeliharaan" <?= $km['status'] === 'pemeliharaan' ? 'selected' : '' ?>>Pemeliharaan</option>
                                                </select>
                                            </form>
                                        </td>
                                    </tr>
                                <?php endforeach; ?>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div>
                <div class="card">
                    <h3>Tambah Kamar Baru</h3>
                    <form method="POST" action="" class="app-form mt-3">
                        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                        <input type="hidden" name="action" value="tambah_kamar">

                        <div class="form-group">
                            <label for="nomor_kamar">Nomor Kamar</label>
                            <input type="text" id="nomor_kamar" name="nomor_kamar" class="form-control" placeholder="Contoh: 104" required>
                        </div>

                        <div class="form-group">
                            <label for="lantai">Lantai</label>
                            <input type="number" id="lantai" name="lantai" class="form-control" value="1" min="1" max="5" required>
                        </div>

                        <div class="form-group">
                            <label for="tipe">Tipe Kamar</label>
                            <select id="tipe" name="tipe" class="form-control">
                                <option value="Standard">Standard</option>
                                <option value="Deluxe">Deluxe</option>
                                <option value="VIP">VIP</option>
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="harga_bulanan">Harga Sewa / Bulan (Rp)</label>
                            <input type="number" id="harga_bulanan" name="harga_bulanan" class="form-control" placeholder="Contoh: 1500000" required>
                        </div>

                        <div class="form-group">
                            <label for="fasilitas">Fasilitas Kamar</label>
                            <textarea id="fasilitas" name="fasilitas" class="form-control" rows="3" placeholder="Kasur, lemari, meja belajar, AC..."></textarea>
                        </div>

                        <button type="submit" class="btn btn-primary btn-block mt-2">Simpan Kamar</button>
                    </form>
                </div>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
