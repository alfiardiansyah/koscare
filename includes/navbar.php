<?php
$user = current_user();
?>
<header class="app-navbar">
    <div class="navbar-left">
        <button id="sidebarToggle" class="btn-icon" title="Toggle Sidebar">
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
        <span class="navbar-brand"><?= e($appTheme['nama_aplikasi']) ?></span>
    </div>

    <div class="navbar-right">
        <?php if ($user): ?>
            <div class="user-pill">
                <span class="user-avatar-circle"><?= strtoupper(substr($user['nama_lengkap'], 0, 1)) ?></span>
                <div class="user-meta">
                    <span class="user-meta-name"><?= e($user['nama_lengkap']) ?></span>
                    <span class="user-meta-role">
                        <?= ucfirst($user['role']) ?> <?= !empty($user['nomor_kamar']) ? '· Kamar ' . e($user['nomor_kamar']) : '' ?>
                    </span>
                </div>
            </div>
            <a href="<?= BASE_URL ?>logout.php" class="btn-logout" title="Keluar">
                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
                <span>Keluar</span>
            </a>
        <?php endif; ?>
    </div>
</header>
