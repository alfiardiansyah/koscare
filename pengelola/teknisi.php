<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();
    $action = $_POST['action'] ?? '';
    
    if ($action === 'tambah_teknisi') {
        $nama = trim($_POST['nama_lengkap'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $telp = trim($_POST['nomor_telepon'] ?? '');
        $keahlian = trim($_POST['keahlian'] ?? '');
        
        if (empty($nama) || empty($email) || empty($telp)) {
            $error = 'Nama, email, dan nomor telepon teknisi wajib diisi.';
        } else {
            try {
                $defaultPass = password_hash('password123', PASSWORD_BCRYPT);
                $stmt = $pdo->prepare("INSERT INTO users (nama_lengkap, email, password, nomor_telepon, role, keahlian, status_aktif) VALUES (?, ?, ?, ?, 'teknisi', ?, 1)");
                $stmt->execute([$nama, $email, $defaultPass, $telp, $keahlian]);
                $message = "Teknisi $nama berhasil didaftarkan (Kata sandi default: password123).";
            } catch (PDOException $e) {
                $error = 'Email teknisi sudah terdaftar.';
            }
        }
    }
}

$stmt = $pdo->query("SELECT u.*, 
    COUNT(CASE WHEN r.status IN ('Dijadwalkan', 'Sedang dikerjakan') THEN 1 END) as tugas_aktif,
    COUNT(CASE WHEN r.status = 'Selesai' THEN 1 END) as tugas_selesai,
    AVG(sr.rating) as avg_rating
    FROM users u 
    LEFT JOIN reports r ON u.id = r.teknisi_id 
    LEFT JOIN service_ratings sr ON u.id = sr.teknisi_id 
    WHERE u.role = 'teknisi' 
    GROUP BY u.id 
    ORDER BY u.nama_lengkap ASC");
$teknisi_list = $stmt->fetchAll();

$page_title = 'Manajemen Petugas Teknisi';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header flex-between">
            <div>
                <h2>Manajemen Petugas Teknisi</h2>
                <p class="text-muted">Kelola data mitra teknisi perbaikan listrik, plumbing, AC, dan bangunan.</p>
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
                    <h3>Daftar Teknisi Siaga</h3>
                    <div class="table-responsive mt-3">
                        <table class="table">
                            <thead>
                                <tr>
                                    <th>Nama Teknisi</th>
                                    <th>Keahlian Spesialisasi</th>
                                    <th>No. Kontak</th>
                                    <th>Tugas Aktif</th>
                                    <th>Selesai</th>
                                    <th>Rating</th>
                                </tr>
                            </thead>
                            <tbody>
                                <?php foreach ($teknisi_list as $t): ?>
                                    <tr>
                                        <td><strong><?= e($t['nama_lengkap']) ?></strong></td>
                                        <td><span class="badge" style="background:#fef3c7; color:#b45309;"><?= e($t['keahlian']) ?></span></td>
                                        <td><?= e($t['nomor_telepon']) ?></td>
                                        <td><strong><?= (int)$t['tugas_aktif'] ?></strong> tugas</td>
                                        <td><?= (int)$t['tugas_selesai'] ?> tuntas</td>
                                        <td>
                                            <?php if ($t['avg_rating']): ?>
                                                <span style="color:#d97706; font-weight:bold;">★ <?= number_format($t['avg_rating'], 1) ?></span>
                                            <?php else: ?>
                                                <span class="text-muted">-</span>
                                            <?php endif; ?>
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
                    <h3>Tambah Teknisi Baru</h3>
                    <form method="POST" action="" class="app-form mt-3">
                        <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                        <input type="hidden" name="action" value="tambah_teknisi">

                        <div class="form-group">
                            <label for="nama_lengkap">Nama Lengkap</label>
                            <input type="text" id="nama_lengkap" name="nama_lengkap" class="form-control" placeholder="Contoh: Pak Bambang" required>
                        </div>

                        <div class="form-group">
                            <label for="email">Email</label>
                            <input type="email" id="email" name="email" class="form-control" placeholder="teknisi@email.com" required>
                        </div>

                        <div class="form-group">
                            <label for="nomor_telepon">No. WhatsApp</label>
                            <input type="text" id="nomor_telepon" name="nomor_telepon" class="form-control" placeholder="08xxxxxxxxxx" required>
                        </div>

                        <div class="form-group">
                            <label for="keahlian">Spesialisasi / Keahlian</label>
                            <input type="text" id="keahlian" name="keahlian" class="form-control" placeholder="Contoh: AC, Kulkas & Listrik" required>
                        </div>

                        <button type="submit" class="btn btn-primary btn-block mt-2">Daftarkan Teknisi</button>
                    </form>
                </div>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
