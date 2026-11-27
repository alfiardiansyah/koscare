<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('pengelola');

$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();

    if (isset($_POST['action']) && $_POST['action'] === 'reset_default') {
        $defaults = [
            'warna_utama'    => '#8b5cf6',
            'warna_sekunder' => '#7c3aed',
            'warna_aksen'    => '#c084fc',
            'warna_latar'    => '#faf8ff',
            'warna_tombol'   => '#8b5cf6',
            'mode_bawaan'    => 'light',
            'nama_aplikasi'  => 'KosCare'
        ];
        foreach ($defaults as $k => $v) {
            $stmt = $pdo->prepare("UPDATE app_settings SET setting_value = ? WHERE setting_key = ?");
            $stmt->execute([$v, $k]);
        }
        $message = 'Tema berhasil dikembalikan ke pengaturan default standar KosCare!';
    } else {
        $nama_app = trim($_POST['nama_aplikasi'] ?? 'KosCare');
        $w_utama  = trim($_POST['warna_utama'] ?? '');
        $w_sek    = trim($_POST['warna_sekunder'] ?? '');
        $w_aksen  = trim($_POST['warna_aksen'] ?? '');
        $w_tombol = trim($_POST['warna_tombol'] ?? '');

        $hex_pattern = '/^#([a-f0-9]{6})$/i';
        if (!preg_match($hex_pattern, $w_utama) || !preg_match($hex_pattern, $w_sek) || !preg_match($hex_pattern, $w_aksen) || !preg_match($hex_pattern, $w_tombol)) {
            $error = 'Format warna tidak valid. Harap gunakan format HEX yang benar (contoh: #0d9488).';
        } else {
            $updates = [
                'nama_aplikasi' => $nama_app,
                'warna_utama'   => $w_utama,
                'warna_sekunder'=> $w_sek,
                'warna_aksen'   => $w_aksen,
                'warna_tombol'  => $w_tombol
            ];
            foreach ($updates as $k => $v) {
                $stmt = $pdo->prepare("UPDATE app_settings SET setting_value = ? WHERE setting_key = ?");
                $stmt->execute([$v, $k]);
            }
            $message = 'Pengaturan tema aplikasi berhasil disimpan dan langsung berlaku di seluruh halaman!';
        }
    }
}

$appTheme = get_app_theme($pdo);
$page_title = 'Pengaturan Tampilan Aplikasi';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header">
            <h2>Pengaturan Tampilan Aplikasi (Theme Customizer)</h2>
            <p class="text-muted">Kustomisasi identitas visual dan skema warna aplikasi. Berlaku otomatis untuk semua pengguna.</p>
        </div>

        <?php if (!empty($message)): ?>
            <div class="alert alert-success"><?= e($message) ?></div>
        <?php endif; ?>
        <?php if (!empty($error)): ?>
            <div class="alert alert-danger"><?= e($error) ?></div>
        <?php endif; ?>

        <div class="grid-2">
            <div class="card">
                <h3>Skema Warna & Identitas</h3>
                <form method="POST" action="" class="app-form mt-3" id="themeForm">
                    <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">

                    <div class="form-group">
                        <label for="nama_aplikasi">Nama Tampilan Aplikasi</label>
                        <input type="text" id="nama_aplikasi" name="nama_aplikasi" class="form-control" value="<?= e($appTheme['nama_aplikasi']) ?>" required>
                    </div>

                    <div class="form-group">
                        <label for="warna_utama">Warna Utama (Primary Color)</label>
                        <div class="color-picker-input">
                            <input type="color" id="picker_utama" value="<?= e($appTheme['warna_utama']) ?>" onchange="updateHexField('picker_utama', 'warna_utama')">
                            <input type="text" id="warna_utama" name="warna_utama" class="form-control" value="<?= e($appTheme['warna_utama']) ?>" onchange="updateColorPicker('warna_utama', 'picker_utama')">
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="warna_sekunder">Warna Sekunder (Hover/Active)</label>
                        <div class="color-picker-input">
                            <input type="color" id="picker_sekunder" value="<?= e($appTheme['warna_sekunder']) ?>" onchange="updateHexField('picker_sekunder', 'warna_sekunder')">
                            <input type="text" id="warna_sekunder" name="warna_sekunder" class="form-control" value="<?= e($appTheme['warna_sekunder']) ?>" onchange="updateColorPicker('warna_sekunder', 'picker_sekunder')">
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="warna_aksen">Warna Aksen</label>
                        <div class="color-picker-input">
                            <input type="color" id="picker_aksen" value="<?= e($appTheme['warna_aksen']) ?>" onchange="updateHexField('picker_aksen', 'warna_aksen')">
                            <input type="text" id="warna_aksen" name="warna_aksen" class="form-control" value="<?= e($appTheme['warna_aksen']) ?>" onchange="updateColorPicker('warna_aksen', 'picker_aksen')">
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="warna_tombol">Warna Tombol Utama</label>
                        <div class="color-picker-input">
                            <input type="color" id="picker_tombol" value="<?= e($appTheme['warna_tombol']) ?>" onchange="updateHexField('picker_tombol', 'warna_tombol')">
                            <input type="text" id="warna_tombol" name="warna_tombol" class="form-control" value="<?= e($appTheme['warna_tombol']) ?>" onchange="updateColorPicker('warna_tombol', 'picker_tombol')">
                        </div>
                    </div>

                    <button type="submit" class="btn btn-primary mt-3">Simpan Pengaturan Tema</button>
                </form>

                <form method="POST" action="" class="mt-2" onsubmit="return confirm('Kembalikan warna ke default standar KosCare?');">
                    <input type="hidden" name="csrf_token" value="<?= csrf_token() ?>">
                    <input type="hidden" name="action" value="reset_default">
                    <button type="submit" class="btn btn-outline btn-sm">Reset ke Standar</button>
                </form>
            </div>

            <div class="card">
                <h3>Pratinjau Komponen UI (Live Preview)</h3>
                <div class="p-4 border rounded mt-3" style="background: #f8fafc;">
                    <strong style="color: var(--primary-color); font-size: 18px;"><?= e($appTheme['nama_aplikasi']) ?> Preview</strong>
                    <p class="text-sm mt-2 text-muted">Contoh kartu laporan fasilitas kos dengan skema warna yang Anda pilih.</p>
                    <div class="mt-3 flex-gap">
                        <button class="btn" style="background: var(--btn-color); color: white;">Tombol Utama</button>
                        <button class="btn btn-outline" style="border-color: var(--primary-color); color: var(--primary-color);">Tombol Garis</button>
                    </div>
                </div>
            </div>
        </div>
    </main>
</div>

<script>
function updateHexField(pickerId, inputId) {
    var val = document.getElementById(pickerId).value;
    document.getElementById(inputId).value = val;
}
function updateColorPicker(inputId, pickerId) {
    var val = document.getElementById(inputId).value;
    if (/^#[0-9A-F]{6}$/i.test(val)) {
        document.getElementById(pickerId).value = val;
    }
}
</script>
<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
