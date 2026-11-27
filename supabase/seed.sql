-- ============================================================================
-- KosCare - Initial Seed Data (Idempotent)
-- Run AFTER supabase/schema.sql and scripts/seed-users.mjs (or before; rooms
-- penghuni_id links can be updated after users exist).
-- ============================================================================

-- 1. Rooms
INSERT INTO public.rooms (id, nomor_kamar, lantai, tipe, harga_bulanan, status, fasilitas) VALUES
  (1, '101', 1, 'Standard', 1200000, 'tersedia', 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar'),
  (2, '102', 1, 'Standard', 1200000, 'terisi', 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar'),
  (3, '103', 1, 'Standard', 1200000, 'pemeliharaan', 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar'),
  (4, '201', 2, 'Deluxe', 1650000, 'tersedia', 'Kasur Queen, Lemari 2 Pintu, AC, Kamar Mandi Dalam'),
  (5, '204', 2, 'Deluxe', 1650000, 'terisi', 'Kasur Queen, Lemari 2 Pintu, AC, Kamar Mandi Dalam'),
  (6, '301', 3, 'VIP', 2200000, 'terisi', 'Kasur King, Water Heater, Smart TV, AC, Balkon'),
  (7, '302', 3, 'VIP', 2200000, 'tersedia', 'Kasur King, Water Heater, Smart TV, AC, Balkon')
ON CONFLICT (nomor_kamar) DO NOTHING;

-- 2. Categories
INSERT INTO public.categories (id, nama, deskripsi, status_aktif) VALUES
  (1, 'Listrik & Penerangan', 'Lampu putus, saklar korsleting, MCB trip, stop kontak rusak', true),
  (2, 'Sanitasi & Plumbing', 'Pipa bocor, keran patah, kloset mampet, shower rusak', true),
  (3, 'Pintu, Jendela & Kunci', 'Engsel longgar, slot kunci macet, handel patah, jendela seret', true),
  (4, 'AC & Sirkulasi Udara', 'AC tidak dingin, bocor air, berisik berlebih, exhaust mati', true),
  (5, 'Internet & Wi-Fi', 'Sinyal hilang, router lantai mati, koneksi lambat ekstrim', true),
  (6, 'Perabotan Kamar', 'Meja patah, lemari rusak, ranjang goyang, kursi patah', true),
  (7, 'Atap & Plafon', 'Rembesan bocor saat hujan, plafon retak atau melengkung', true),
  (8, 'Fasilitas Bersama', 'Dapur umum, dispenser, parkiran, mesin cuci bersama', true)
ON CONFLICT (nama) DO NOTHING;

-- 3. Announcements
INSERT INTO public.announcements (id, judul, konten, kategori, target_role, penulis, tanggal_publikasi, is_active) VALUES
  (1, 'Pemeriksaan Rutin Saluran Air & Pembersihan Toren Utama', 'Diberitahukan kepada seluruh penghuni bahwa hari Minggu pukul 09.00 - 11.30 WIB akan dilakukan pengurasan toren air.', 'Pemeliharaan', 'semua', 'Ibu Vania Raissa', CURRENT_DATE, true),
  (2, 'Pemeliharaan Akses Wi-Fi & Upgrade Bandwidth Lantai 2', 'Pemasangan access point Wi-Fi 6 baru telah selesai di lorong lantai 2 dan 3.', 'Umum', 'penghuni', 'Ibu Vania Raissa', CURRENT_DATE, true)
ON CONFLICT (id) DO NOTHING;

-- 4. App Settings
INSERT INTO public.app_settings (setting_key, setting_value) VALUES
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
  ('email_pengelola', 'vaniaraissa0@gmail.com')
ON CONFLICT (setting_key) DO NOTHING;

-- 5. Feature Settings
INSERT INTO public.feature_settings (feature_key, is_enabled, keterangan) VALUES
  ('dashboard', true, 'Dashboard Utama Penghuni'),
  ('buat_laporan', true, 'Form Buat Laporan Kerusakan'),
  ('riwayat_laporan', true, 'Daftar & Riwayat Laporan'),
  ('detail_status', true, 'Pelacakan Status & Diskusi'),
  ('info_kamar', true, 'Informasi Kamar & Fasilitas'),
  ('pengumuman', true, 'Papan Pengumuman Resmi'),
  ('notifikasi', true, 'Sistem Notifikasi Pengingat'),
  ('jadwal_teknisi', true, 'Jadwal Kunjungan Teknisi'),
  ('penilaian_layanan', true, 'Penilaian Layanan & Ulasan'),
  ('pusat_bantuan', true, 'Pusat Bantuan & FAQ'),
  ('profil_penghuni', true, 'Profil Akun Penghuni'),
  ('pengaturan_sandi', true, 'Pengaturan Kata Sandi')
ON CONFLICT (feature_key) DO NOTHING;

-- 6. Sync identity sequences so subsequent inserts do not collide
SELECT setval(pg_get_serial_sequence('public.rooms', 'id'), COALESCE((SELECT MAX(id) FROM public.rooms), 1), true);
SELECT setval(pg_get_serial_sequence('public.categories', 'id'), COALESCE((SELECT MAX(id) FROM public.categories), 1), true);
SELECT setval(pg_get_serial_sequence('public.announcements', 'id'), COALESCE((SELECT MAX(id) FROM public.announcements), 1), true);
SELECT setval(pg_get_serial_sequence('public.app_settings', 'id'), COALESCE((SELECT MAX(id) FROM public.app_settings), 1), true);
SELECT setval(pg_get_serial_sequence('public.feature_settings', 'id'), COALESCE((SELECT MAX(id) FROM public.feature_settings), 1), true);
