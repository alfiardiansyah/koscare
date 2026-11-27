<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/auth.php';
require_role('penghuni');
enforce_feature_access($pdo, 'pusat_bantuan');

$appTheme = get_app_theme($pdo);
$page_title = 'Pusat Bantuan & Panduan Layanan';
require_once __DIR__ . '/../includes/header.php';
require_once __DIR__ . '/../includes/navbar.php';
?>

<div class="app-layout">
    <?php require_once __DIR__ . '/../includes/sidebar.php'; ?>
    <main class="app-content">
        <div class="content-header">
            <h2>Pusat Bantuan & Panduan Layanan</h2>
            <p class="text-muted">Temukan panduan pelaporan kerusakan, arti 6 tahapan status, dan kontak siaga pengelola kos.</p>
        </div>

        <!-- Hotline Emergency -->
        <div class="card mb-4" style="background: linear-gradient(135deg, #0d9488, #0f766e); color: white;">
            <h3>Layanan Kontak Siaga Kos</h3>
            <p class="mt-1" style="color: #ccfbf1; font-size: 14px;"><?= e($appTheme['nama_kos'] ?? 'KosCare Residence') ?> · <?= e($appTheme['alamat_kos'] ?? 'Jl. Kaliurang KM 5.2') ?></p>
            <div class="grid-2 mt-3 pt-3" style="border-top: 1px solid rgba(255,255,255,0.2);">
                <div>
                    <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #ccfbf1;">WhatsApp Pengelola:</span>
                    <h4 style="font-size: 16px; margin-top: 2px;"><?= e($appTheme['telepon_pengelola'] ?? '0812-3456-7890') ?></h4>
                </div>
                <div>
                    <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #ccfbf1;">Email Resmi:</span>
                    <h4 style="font-size: 16px; margin-top: 2px;"><?= e($appTheme['email_pengelola'] ?? 'vaniaraissa0@gmail.com') ?></h4>
                </div>
            </div>
        </div>

        <!-- Panduan 6 Status -->
        <div class="card mb-4">
            <h3>Arti 6 Tahapan Status Penanganan</h3>
            <div class="grid-2 mt-3">
                <div class="p-3 border rounded mb-2">
                    <span class="badge badge-status-menunggu">Menunggu</span>
                    <p class="text-xs text-muted mt-2">Laporan baru terkirim dan berada di antrean pemeriksaan pengelola kos.</p>
                </div>
                <div class="p-3 border rounded mb-2">
                    <span class="badge badge-status-diverifikasi">Diverifikasi</span>
                    <p class="text-xs text-muted mt-2">Pengelola telah memvalidasi kerusakan fasilitas resmi kos.</p>
                </div>
                <div class="p-3 border rounded mb-2">
                    <span class="badge badge-status-dijadwalkan">Dijadwalkan</span>
                    <p class="text-xs text-muted mt-2">Petugas teknisi telah ditugaskan dan waktu estimasi kunjungan perbaikan telah ditentukan.</p>
                </div>
                <div class="p-3 border rounded mb-2">
                    <span class="badge badge-status-sedang-dikerjakan">Sedang dikerjakan</span>
                    <p class="text-xs text-muted mt-2">Teknisi sedang berada di lokasi melakukan perbaikan fisik fasilitas.</p>
                </div>
                <div class="p-3 border rounded mb-2">
                    <span class="badge badge-status-selesai">Selesai</span>
                    <p class="text-xs text-muted mt-2">Perbaikan tuntas diselesaikan dengan bukti foto dan penghuni dapat memberikan ulasan bintang.</p>
                </div>
                <div class="p-3 border rounded mb-2">
                    <span class="badge badge-status-ditolak">Ditolak</span>
                    <p class="text-xs text-muted mt-2">Laporan ditolak disertai alasan wajib (misal bukan fasilitas resmi kos).</p>
                </div>
            </div>
        </div>

        <!-- FAQ -->
        <div class="card">
            <h3>Pertanyaan yang Sering Diajukan (FAQ)</h3>
            <div class="mt-3 divide-y">
                <div class="py-3">
                    <strong>Berapa lama rata-rata laporan kerusakan ditangani?</strong>
                    <p class="text-sm text-muted mt-1">Untuk kategori DARURAT (korsleting, bau hangus, pipa pecah), penanganan dilakukan maksimal 1-2 jam. Untuk urgensi sedang dan rendah, teknisi meninjau dalam kurun waktu 1x24 jam kerja.</p>
                </div>
                <div class="py-3">
                    <strong>Apakah perbaikan fasilitas kamar dikenakan biaya bagi penghuni?</strong>
                    <p class="text-sm text-muted mt-1">Kerusakan fasilitas akibat usia pakai normal 100% GRATIS ditanggung pengelola. Biaya penggantian hanya dibebankan jika kerusakan terjadi karena kelalaian fatal penghuni.</p>
                </div>
                <div class="py-3">
                    <strong>Bagaimana jika saya tidak sedang berada di kamar saat teknisi datang?</strong>
                    <p class="text-sm text-muted mt-1">Pengelola dapat mendampingi teknisi masuk dengan izin tertulis penghuni via kolom tanggapan menggunakan kunci cadangan pos.</p>
                </div>
            </div>
        </div>
    </main>
</div>

<script src="<?= BASE_URL ?>assets/js/main.js"></script>
</body>
</html>
