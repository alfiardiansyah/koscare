<?php
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/app.php';
$appTheme = get_app_theme($pdo);
$page_title = 'Selamat Datang di ' . $appTheme['nama_aplikasi'];
require_once __DIR__ . '/includes/header.php';
?>

<div class="landing-container">
    <header class="landing-nav">
        <div class="container flex-between">
            <div class="brand-group">
                <span class="brand-symbol">KC</span>
                <span class="brand-title"><?= e($appTheme['nama_aplikasi']) ?></span>
            </div>
            <div class="nav-actions">
                <a href="<?= BASE_URL ?>login.php" class="btn btn-outline">Masuk</a>
                <a href="<?= BASE_URL ?>register.php" class="btn btn-primary">Daftar Penghuni</a>
            </div>
        </div>
    </header>

    <main class="container hero-section">
        <div class="hero-badge">Sistem Pelaporan & Pemantauan Terpadu</div>
        <h1 class="hero-headline">Fasilitas Kos Rusak? Laporkan & Pantau Perbaikannya Secara Real-Time.</h1>
        <p class="hero-subtext">
            KosCare mempermudah penghuni kos mengirim laporan kerusakan lampu, pipa, AC, pintu hingga Wi-Fi secara terstruktur. Pengelola dan teknisi merespons lebih cepat, transparan, dan terdokumentasi.
        </p>
        <div class="hero-buttons">
            <a href="<?= BASE_URL ?>login.php" class="btn btn-primary btn-lg">Mulai Buat Laporan</a>
            <a href="#cara-kerja" class="btn btn-secondary btn-lg">Pelajari Cara Kerja</a>
        </div>
    </main>

    <section id="cara-kerja" class="container features-section">
        <h2 class="section-title">Bagaimana KosCare Bekerja</h2>
        <div class="grid-3">
            <div class="card feature-card">
                <div class="feature-num">01</div>
                <h3>Kirim Laporan Cepat</h3>
                <p>Isi formulir kerusakan, pilih kategori, tentukan tingkat urgensi, dan sertakan foto kondisi fasilitas yang bermasalah.</p>
            </div>
            <div class="card feature-card">
                <div class="feature-num">02</div>
                <h3>Verifikasi & Penjadwalan</h3>
                <p>Pengelola memverifikasi laporan secara terpusat, menentukan jadwal kunjungan, dan menugaskan teknisi ahli yang sesuai.</p>
            </div>
            <div class="card feature-card">
                <div class="feature-num">03</div>
                <h3>Perbaikan Transparan & Ulasan</h3>
                <p>Pantau timeline 6 status penanganan, dokumentasi foto perbaikan fisik selesai, dan beri ulasan kepuasan layanan.</p>
            </div>
        </div>
    </section>

    <footer class="landing-footer">
        <div class="container text-center">
            <p>&copy; <?= date('Y') ?> <?= e($appTheme['nama_aplikasi']) ?>. Hak Cipta Dilindungi.</p>
        </div>
    </footer>
</div>

</body>
</html>
