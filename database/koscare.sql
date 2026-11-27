-- ========================================================
-- Database Schema & Initial Data for KosCare
-- Sistem Pelaporan & Pemantauan Kerusakan Fasilitas Kos
-- Target: MySQL 5.7+ / MariaDB 10.4+ (XAMPP for Windows)
-- ========================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+07:00";

CREATE DATABASE IF NOT EXISTS `koscare` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `koscare`;

-- --------------------------------------------------------
-- 1. Tabel users
-- --------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `nama_lengkap` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `nomor_telepon` VARCHAR(20) NOT NULL,
  `role` ENUM('pengelola','penghuni','teknisi') NOT NULL DEFAULT 'penghuni',
  `nomor_kamar` VARCHAR(20) DEFAULT NULL,
  `keahlian` VARCHAR(150) DEFAULT NULL,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `must_change_password` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_email_unique` (`email`),
  KEY `idx_role` (`role`),
  KEY `idx_status_aktif` (`status_aktif`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 2. Tabel rooms (Manajemen Kamar)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `rooms`;
CREATE TABLE `rooms` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `nomor_kamar` VARCHAR(20) NOT NULL,
  `lantai` INT(11) NOT NULL DEFAULT 1,
  `tipe` ENUM('Standard','Deluxe','VIP') NOT NULL DEFAULT 'Standard',
  `harga_bulanan` INT(11) NOT NULL,
  `status` ENUM('tersedia','terisi','pemeliharaan') NOT NULL DEFAULT 'tersedia',
  `fasilitas` TEXT NOT NULL,
  `penghuni_id` INT(11) DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_kamar_unique` (`nomor_kamar`),
  KEY `idx_kamar_status` (`status`),
  KEY `idx_kamar_penghuni` (`penghuni_id`),
  CONSTRAINT `fk_rooms_penghuni` FOREIGN KEY (`penghuni_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 3. Tabel categories
-- --------------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `nama` VARCHAR(80) NOT NULL,
  `deskripsi` TEXT DEFAULT NULL,
  `status_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_kategori_status` (`status_aktif`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 4. Tabel reports
-- --------------------------------------------------------
DROP TABLE IF EXISTS `reports`;
CREATE TABLE `reports` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `nomor_laporan` VARCHAR(40) NOT NULL,
  `user_id` INT(11) NOT NULL,
  `kategori_id` INT(11) NOT NULL,
  `lokasi` VARCHAR(120) NOT NULL,
  `nomor_kamar` VARCHAR(20) DEFAULT NULL,
  `judul` VARCHAR(200) NOT NULL,
  `deskripsi` TEXT NOT NULL,
  `urgensi` ENUM('rendah','sedang','tinggi','darurat') NOT NULL DEFAULT 'sedang',
  `foto_path` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('Menunggu','Diverifikasi','Dijadwalkan','Sedang dikerjakan','Selesai','Ditolak') NOT NULL DEFAULT 'Menunggu',
  `teknisi_id` INT(11) DEFAULT NULL,
  `jadwal_kunjungan` DATETIME DEFAULT NULL,
  `catatan_pengelola` TEXT DEFAULT NULL,
  `alasan_penolakan` TEXT DEFAULT NULL,
  `catatan_penyelesaian` TEXT DEFAULT NULL,
  `foto_perbaikan_path` VARCHAR(255) DEFAULT NULL,
  `tanggal_penugasan` DATETIME DEFAULT NULL,
  `tanggal_penyelesaian` DATETIME DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_nomor_laporan` (`nomor_laporan`),
  KEY `idx_reports_user` (`user_id`),
  KEY `idx_reports_kategori` (`kategori_id`),
  KEY `idx_reports_teknisi` (`teknisi_id`),
  KEY `idx_reports_status` (`status`),
  KEY `idx_reports_urgensi` (`urgensi`),
  CONSTRAINT `fk_reports_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_reports_kategori` FOREIGN KEY (`kategori_id`) REFERENCES `categories` (`id`),
  CONSTRAINT `fk_reports_teknisi` FOREIGN KEY (`teknisi_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 5. Tabel report_status_history
-- --------------------------------------------------------
DROP TABLE IF EXISTS `report_status_history`;
CREATE TABLE `report_status_history` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `report_id` INT(11) NOT NULL,
  `user_id` INT(11) NOT NULL,
  `status` ENUM('Menunggu','Diverifikasi','Dijadwalkan','Sedang dikerjakan','Selesai','Ditolak') NOT NULL,
  `catatan` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_history_report` (`report_id`),
  CONSTRAINT `fk_history_report` FOREIGN KEY (`report_id`) REFERENCES `reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_history_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 6. Tabel report_comments
-- --------------------------------------------------------
DROP TABLE IF EXISTS `report_comments`;
CREATE TABLE `report_comments` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `report_id` INT(11) NOT NULL,
  `user_id` INT(11) NOT NULL,
  `pesan` TEXT NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comments_report` (`report_id`),
  CONSTRAINT `fk_comments_report` FOREIGN KEY (`report_id`) REFERENCES `reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_comments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 7. Tabel service_ratings (Penilaian & Ulasan Layanan)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `service_ratings`;
CREATE TABLE `service_ratings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `report_id` INT(11) NOT NULL,
  `user_id` INT(11) NOT NULL,
  `teknisi_id` INT(11) DEFAULT NULL,
  `rating` TINYINT(1) NOT NULL DEFAULT 5,
  `ulasan` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_rating_report` (`report_id`),
  CONSTRAINT `fk_ratings_report` FOREIGN KEY (`report_id`) REFERENCES `reports` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_ratings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 8. Tabel announcements (Pengumuman)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `announcements`;
CREATE TABLE `announcements` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `judul` VARCHAR(150) NOT NULL,
  `konten` TEXT NOT NULL,
  `kategori` ENUM('Umum','Pemeliharaan','Darurat','Info Pembayaran') NOT NULL DEFAULT 'Umum',
  `target_role` ENUM('semua','penghuni','teknisi') NOT NULL DEFAULT 'semua',
  `penulis` VARCHAR(100) NOT NULL,
  `tanggal_publikasi` DATE NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 9. Tabel notifications
-- --------------------------------------------------------
DROP TABLE IF EXISTS `notifications`;
CREATE TABLE `notifications` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `user_id` INT(11) NOT NULL,
  `target_role` ENUM('pengelola','penghuni','teknisi') DEFAULT NULL,
  `report_id` INT(11) DEFAULT NULL,
  `judul` VARCHAR(150) NOT NULL,
  `pesan` TEXT NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notif_user` (`user_id`),
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 10. Tabel app_settings
-- --------------------------------------------------------
DROP TABLE IF EXISTS `app_settings`;
CREATE TABLE `app_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `setting_key` VARCHAR(50) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_setting_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 11. Tabel feature_settings
-- --------------------------------------------------------
DROP TABLE IF EXISTS `feature_settings`;
CREATE TABLE `feature_settings` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `feature_key` VARCHAR(50) NOT NULL,
  `is_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `keterangan` VARCHAR(150) NOT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_feature_key` (`feature_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- 12. Tabel activity_logs
-- --------------------------------------------------------
DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE `activity_logs` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `user_id` INT(11) NOT NULL,
  `aksi` VARCHAR(100) NOT NULL,
  `detail` TEXT DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_logs_user` (`user_id`),
  CONSTRAINT `fk_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- SEED DATA AWAL (KATA SANDI MUDAH & BEBAS GANTI)
-- Akun Pengelola: vaniaraissa0@gmail.com / Password: 1sampai11 (atau 123456)
-- Akun Penghuni: nola@koscare.id / Password: 123456
-- Akun Teknisi: joko@koscare.id / Password: 123456
-- --------------------------------------------------------

INSERT INTO `users` (`id`, `nama_lengkap`, `email`, `password`, `nomor_telepon`, `role`, `nomor_kamar`, `keahlian`, `status_aktif`, `must_change_password`, `created_at`) VALUES
(1, 'Ibu Vania Raissa', 'vaniaraissa0@gmail.com', '$2y$10$IoaMU1ARkEs4wHMX1f3q0ujlWiupFNhnmcGfKtQp5FqHhgL0e2O0i', '081234567890', 'pengelola', NULL, NULL, 1, 0, '2026-01-10 08:00:00'),
(2, 'Nola Putri Utami', 'nola@koscare.id', '$2y$10$nBGb06Xly4xFBpj4QohXruXHJeWbfJqTJRUXpTN.7waGyQzyjWvJy', '082198765432', 'penghuni', '204', NULL, 1, 0, '2026-02-15 09:30:00'),
(3, 'Dimas Arya Pratama', 'dimas@koscare.id', '$2y$10$nBGb06Xly4xFBpj4QohXruXHJeWbfJqTJRUXpTN.7waGyQzyjWvJy', '081345678912', 'penghuni', '102', NULL, 1, 0, '2026-03-01 11:20:00'),
(4, 'Siti Rahmawati', 'siti@koscare.id', '$2y$10$nBGb06Xly4xFBpj4QohXruXHJeWbfJqTJRUXpTN.7waGyQzyjWvJy', '085678912345', 'penghuni', '301', NULL, 1, 0, '2026-04-12 14:15:00'),
(5, 'Pak Joko Siswanto', 'joko@koscare.id', '$2y$10$nBGb06Xly4xFBpj4QohXruXHJeWbfJqTJRUXpTN.7waGyQzyjWvJy', '087812345678', 'teknisi', NULL, 'Listrik, AC & Elektronika', 1, 0, '2026-01-12 10:00:00'),
(6, 'Pak Agus Santoso', 'agus@koscare.id', '$2y$10$nBGb06Xly4xFBpj4QohXruXHJeWbfJqTJRUXpTN.7waGyQzyjWvJy', '089612345678', 'teknisi', NULL, 'Plumbing, Sanitasi & Bangunan', 1, 0, '2026-01-15 10:00:00');

INSERT INTO `rooms` (`id`, `nomor_kamar`, `lantai`, `tipe`, `harga_bulanan`, `status`, `fasilitas`, `penghuni_id`) VALUES
(1, '101', 1, 'Standard', 1200000, 'tersedia', 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar', NULL),
(2, '102', 1, 'Standard', 1200000, 'terisi', 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar', 3),
(3, '103', 1, 'Standard', 1200000, 'pemeliharaan', 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar', NULL),
(4, '201', 2, 'Deluxe', 1650000, 'tersedia', 'Kasur Queen, Lemari 2 Pintu, AC, Kamar Mandi Dalam', NULL),
(5, '204', 2, 'Deluxe', 1650000, 'terisi', 'Kasur Queen, Lemari 2 Pintu, AC, Kamar Mandi Dalam', 2),
(6, '301', 3, 'VIP', 2200000, 'terisi', 'Kasur King, Water Heater, Smart TV, AC, Balkon', 4),
(7, '302', 3, 'VIP', 2200000, 'tersedia', 'Kasur King, Water Heater, Smart TV, AC, Balkon', NULL);

INSERT INTO `categories` (`id`, `nama`, `deskripsi`, `status_aktif`) VALUES
(1, 'Listrik & Penerangan', 'Lampu putus, saklar korsleting, MCB trip, stop kontak rusak', 1),
(2, 'Sanitasi & Plumbing', 'Pipa bocor, keran patah, kloset mampet, shower rusak', 1),
(3, 'Pintu, Jendela & Kunci', 'Engsel longgar, slot kunci macet, handel patah, jendela seret', 1),
(4, 'AC & Sirkulasi Udara', 'AC tidak dingin, bocor air, berisik berlebih, exhaust mati', 1),
(5, 'Internet & Wi-Fi', 'Sinyal hilang, router lantai mati, koneksi lambat ekstrim', 1),
(6, 'Perabotan Kamar', 'Meja patah, lemari rusak, ranjang goyang, kursi patah', 1),
(7, 'Atap & Plafon', 'Rembesan bocor saat hujan, plafon retak atau melengkung', 1),
(8, 'Fasilitas Bersama', 'Dapur umum, dispenser, parkiran, mesin cuci bersama', 1);

INSERT INTO `announcements` (`id`, `judul`, `konten`, `kategori`, `target_role`, `penulis`, `tanggal_publikasi`, `is_active`) VALUES
(1, 'Pemeriksaan Rutin Saluran Air & Pembersihan Toren Utama', 'Diberitahukan kepada seluruh penghuni bahwa hari Minggu pukul 09.00 - 11.30 WIB akan dilakukan pengurasan toren air.', 'Pemeliharaan', 'semua', 'Ibu Vania Raissa', '2026-10-23', 1),
(2, 'Pemeliharaan Akses Wi-Fi & Upgrade Bandwidth Lantai 2', 'Pemasangan access point Wi-Fi 6 baru telah selesai di lorong lantai 2 dan 3.', 'Umum', 'penghuni', 'Ibu Vania Raissa', '2026-10-22', 1);

INSERT INTO `app_settings` (`setting_key`, `setting_value`) VALUES
('nama_aplikasi', 'KosCare'),
('logo_text', 'KosCare'),
('tema_preset', 'lilac'),
('warna_utama', '#8b5cf6'),
('warna_sekunder', '#7c3aed'),
('warna_aksen', '#c084fc'),
('warna_latar', '#faf8ff'),
('warna_teks', '#1e1b4b'),
('warna_tombol', '#8b5cf6'),
('mode_bawaan', 'light'),
('nama_kos', 'Harmoni Residence'),
('alamat_kos', 'Jl. Kaliurang KM 5.2 No. 48, Sleman, DIY'),
('telepon_pengelola', '0812-3456-7890'),
('email_pengelola', 'vaniaraissa0@gmail.com');

INSERT INTO `feature_settings` (`feature_key`, `is_enabled`, `keterangan`) VALUES
('dashboard', 1, 'Dashboard Utama Penghuni'),
('buat_laporan', 1, 'Form Buat Laporan Kerusakan'),
('riwayat_laporan', 1, 'Daftar & Riwayat Laporan'),
('detail_status', 1, 'Pelacakan Status & Diskusi'),
('info_kamar', 1, 'Informasi Kamar & Fasilitas'),
('pengumuman', 1, 'Papan Pengumuman Resmi'),
('notifikasi', 1, 'Sistem Notifikasi Pengingat'),
('jadwal_teknisi', 1, 'Jadwal Kunjungan Teknisi'),
('penilaian_layanan', 1, 'Penilaian Layanan & Ulasan'),
('pusat_bantuan', 1, 'Pusat Bantuan & FAQ'),
('profil_penghuni', 1, 'Profil Akun Penghuni'),
('pengaturan_sandi', 1, 'Pengaturan Kata Sandi');

COMMIT;
