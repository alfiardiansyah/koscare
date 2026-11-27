<?php
$user = current_user();
$current_page = basename($_SERVER['PHP_SELF']);
$role = $user['role'] ?? '';
?>
<aside class="app-sidebar" id="appSidebar">
    <div class="sidebar-header">
        <div class="sidebar-logo-mark">KC</div>
        <div class="sidebar-brand-text">
            <h4><?= e($appTheme['nama_aplikasi']) ?></h4>
            <span class="badge-role"><?= strtoupper($role) ?></span>
        </div>
    </div>

    <nav class="sidebar-nav">
        <?php if ($role === 'penghuni'): ?>
            <a href="<?= BASE_URL ?>penghuni/dashboard.php" class="nav-item <?= $current_page === 'dashboard.php' ? 'active' : '' ?>">
                <span>Dashboard</span>
            </a>
            <a href="<?= BASE_URL ?>penghuni/laporan-buat.php" class="nav-item <?= $current_page === 'laporan-buat.php' ? 'active' : '' ?>">
                <span>+ Buat Laporan Baru</span>
            </a>
            <a href="<?= BASE_URL ?>penghuni/laporan-saya.php" class="nav-item <?= in_array($current_page, ['laporan-saya.php', 'laporan-detail.php']) ? 'active' : '' ?>">
                <span>Laporan Saya</span>
            </a>
            <?php if (is_feature_enabled($pdo, 'riwayat_perbaikan')): ?>
            <a href="<?= BASE_URL ?>penghuni/riwayat.php" class="nav-item <?= $current_page === 'riwayat.php' ? 'active' : '' ?>">
                <span>Riwayat Perbaikan</span>
            </a>
            <?php endif; ?>
            <a href="<?= BASE_URL ?>penghuni/profil.php" class="nav-item <?= $current_page === 'profil.php' ? 'active' : '' ?>">
                <span>Profil Akun</span>
            </a>
            <?php if (is_feature_enabled($pdo, 'pusat_bantuan')): ?>
            <a href="<?= BASE_URL ?>penghuni/bantuan.php" class="nav-item <?= $current_page === 'bantuan.php' ? 'active' : '' ?>">
                <span>Pusat Bantuan & FAQ</span>
            </a>
            <?php endif; ?>

        <?php elseif ($role === 'pengelola'): ?>
            <a href="<?= BASE_URL ?>pengelola/dashboard.php" class="nav-item <?= $current_page === 'dashboard.php' ? 'active' : '' ?>">
                <span>Dashboard Pengelola</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/laporan.php" class="nav-item <?= in_array($current_page, ['laporan.php', 'laporan-detail.php']) ? 'active' : '' ?>">
                <span>Kelola Laporan</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/kamar.php" class="nav-item <?= $current_page === 'kamar.php' ? 'active' : '' ?>">
                <span>Manajemen Kamar</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/pengumuman.php" class="nav-item <?= $current_page === 'pengumuman.php' ? 'active' : '' ?>">
                <span>Papan Pengumuman</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/penghuni.php" class="nav-item <?= $current_page === 'penghuni.php' ? 'active' : '' ?>">
                <span>Data Penghuni</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/teknisi.php" class="nav-item <?= $current_page === 'teknisi.php' ? 'active' : '' ?>">
                <span>Manajemen Teknisi</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/kategori.php" class="nav-item <?= $current_page === 'kategori.php' ? 'active' : '' ?>">
                <span>Kategori Kerusakan</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/pengaturan-tema.php" class="nav-item <?= $current_page === 'pengaturan-tema.php' ? 'active' : '' ?>">
                <span>Pengaturan Tampilan</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/pengaturan-fitur.php" class="nav-item <?= $current_page === 'pengaturan-fitur.php' ? 'active' : '' ?>">
                <span>Pengaturan Fitur</span>
            </a>
            <a href="<?= BASE_URL ?>pengelola/ekspor.php" class="nav-item <?= $current_page === 'ekspor.php' ? 'active' : '' ?>">
                <span>Ekspor Laporan (CSV)</span>
            </a>

        <?php elseif ($role === 'teknisi'): ?>
            <a href="<?= BASE_URL ?>teknisi/dashboard.php" class="nav-item <?= in_array($current_page, ['dashboard.php', 'tugas-detail.php']) ? 'active' : '' ?>">
                <span>Daftar Pekerjaan Saya</span>
            </a>
        <?php endif; ?>
    </nav>
</aside>
