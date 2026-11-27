import type {
  Announcement,
  AppTheme,
  Category,
  FeatureSetting,
  Profile,
  Report,
  ReportComment,
  ReportStatusHistory,
  Room
} from '../types/database';

export const DEFAULT_THEME: AppTheme = {
  nama_aplikasi: 'KosCare',
  warna_utama: '#8b5cf6',
  warna_sekunder: '#7c3aed',
  warna_aksen: '#c084fc',
  warna_latar: '#faf8ff',
  warna_tombol: '#8b5cf6',
  mode_bawaan: 'light',
  nama_kos: 'Harmoni Residence',
  alamat_kos: 'Jl. Kaliurang KM 5.2 No. 48, Sleman, DIY',
  telepon_pengelola: '0812-3456-7890',
  email_pengelola: 'vaniaraissa0@gmail.com'
};

export const DEFAULT_FEATURES: FeatureSetting[] = [
  { id: 1, feature_key: 'dashboard', is_enabled: true, keterangan: 'Dashboard Utama Penghuni' },
  { id: 2, feature_key: 'buat_laporan', is_enabled: true, keterangan: 'Form Buat Laporan Kerusakan' },
  { id: 3, feature_key: 'riwayat_laporan', is_enabled: true, keterangan: 'Daftar & Riwayat Laporan' },
  { id: 4, feature_key: 'detail_status', is_enabled: true, keterangan: 'Pelacakan Status & Diskusi' },
  { id: 5, feature_key: 'info_kamar', is_enabled: true, keterangan: 'Informasi Kamar & Fasilitas' },
  { id: 6, feature_key: 'pengumuman', is_enabled: true, keterangan: 'Papan Pengumuman Resmi' },
  { id: 7, feature_key: 'notifikasi', is_enabled: true, keterangan: 'Sistem Notifikasi Pengingat' },
  { id: 8, feature_key: 'jadwal_teknisi', is_enabled: true, keterangan: 'Jadwal Kunjungan Teknisi' },
  { id: 9, feature_key: 'penilaian_layanan', is_enabled: true, keterangan: 'Penilaian Layanan & Ulasan' },
  { id: 10, feature_key: 'pusat_bantuan', is_enabled: true, keterangan: 'Pusat Bantuan & FAQ' },
  { id: 11, feature_key: 'profil_penghuni', is_enabled: true, keterangan: 'Profil Akun Penghuni' },
  { id: 12, feature_key: 'pengaturan_sandi', is_enabled: true, keterangan: 'Pengaturan Kata Sandi' }
];

const nowIso = new Date().toISOString();
const todayIso = nowIso.slice(0, 10);

export const DEMO_PROFILES: Profile[] = [
  {
    id: 'demo-pengelola-1',
    nama_lengkap: 'Ibu Vania Raissa',
    email: 'vaniaraissa0@gmail.com',
    nomor_telepon: '081234567890',
    role: 'pengelola',
    nomor_kamar: null,
    keahlian: null,
    status_aktif: true,
    must_change_password: false,
    created_at: nowIso
  },
  {
    id: 'demo-penghuni-1',
    nama_lengkap: 'Nola Putri Utami',
    email: 'nola@koscare.id',
    nomor_telepon: '082198765432',
    role: 'penghuni',
    nomor_kamar: '204',
    keahlian: null,
    status_aktif: true,
    must_change_password: false,
    created_at: nowIso
  },
  {
    id: 'demo-penghuni-2',
    nama_lengkap: 'Dimas Arya Pratama',
    email: 'dimas@koscare.id',
    nomor_telepon: '081345678912',
    role: 'penghuni',
    nomor_kamar: '102',
    keahlian: null,
    status_aktif: true,
    must_change_password: false,
    created_at: nowIso
  },
  {
    id: 'demo-teknisi-1',
    nama_lengkap: 'Pak Joko Siswanto',
    email: 'joko@koscare.id',
    nomor_telepon: '087812345678',
    role: 'teknisi',
    nomor_kamar: null,
    keahlian: 'Listrik, AC & Elektronika',
    status_aktif: true,
    must_change_password: false,
    created_at: nowIso
  },
  {
    id: 'demo-teknisi-2',
    nama_lengkap: 'Pak Agus Santoso',
    email: 'agus@koscare.id',
    nomor_telepon: '089612345678',
    role: 'teknisi',
    nomor_kamar: null,
    keahlian: 'Plumbing, Sanitasi & Bangunan',
    status_aktif: true,
    must_change_password: false,
    created_at: nowIso
  }
];

export const DEMO_ROOMS: Room[] = [
  { id: 1, nomor_kamar: '101', lantai: 1, tipe: 'Standard', harga_bulanan: 1200000, status: 'tersedia', fasilitas: 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar', penghuni_id: null },
  { id: 2, nomor_kamar: '102', lantai: 1, tipe: 'Standard', harga_bulanan: 1200000, status: 'terisi', fasilitas: 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar', penghuni_id: 'demo-penghuni-2', penghuni: { nama_lengkap: 'Dimas Arya Pratama' } },
  { id: 3, nomor_kamar: '103', lantai: 1, tipe: 'Standard', harga_bulanan: 1200000, status: 'pemeliharaan', fasilitas: 'Kasur Single, Lemari, Meja Belajar, Kamar Mandi Luar', penghuni_id: null },
  { id: 4, nomor_kamar: '201', lantai: 2, tipe: 'Deluxe', harga_bulanan: 1650000, status: 'tersedia', fasilitas: 'Kasur Queen, Lemari 2 Pintu, AC, Kamar Mandi Dalam', penghuni_id: null },
  { id: 5, nomor_kamar: '204', lantai: 2, tipe: 'Deluxe', harga_bulanan: 1650000, status: 'terisi', fasilitas: 'Kasur Queen, Lemari 2 Pintu, AC, Kamar Mandi Dalam', penghuni_id: 'demo-penghuni-1', penghuni: { nama_lengkap: 'Nola Putri Utami' } },
  { id: 6, nomor_kamar: '301', lantai: 3, tipe: 'VIP', harga_bulanan: 2200000, status: 'terisi', fasilitas: 'Kasur King, Water Heater, Smart TV, AC, Balkon', penghuni_id: null },
  { id: 7, nomor_kamar: '302', lantai: 3, tipe: 'VIP', harga_bulanan: 2200000, status: 'tersedia', fasilitas: 'Kasur King, Water Heater, Smart TV, AC, Balkon', penghuni_id: null }
];

export const DEMO_CATEGORIES: Category[] = [
  { id: 1, nama: 'Listrik & Penerangan', deskripsi: 'Lampu putus, saklar korsleting, MCB trip, stop kontak rusak', status_aktif: true },
  { id: 2, nama: 'Sanitasi & Plumbing', deskripsi: 'Pipa bocor, keran patah, kloset mampet, shower rusak', status_aktif: true },
  { id: 3, nama: 'Pintu, Jendela & Kunci', deskripsi: 'Engsel longgar, slot kunci macet, handel patah, jendela seret', status_aktif: true },
  { id: 4, nama: 'AC & Sirkulasi Udara', deskripsi: 'AC tidak dingin, bocor air, berisik berlebih, exhaust mati', status_aktif: true },
  { id: 5, nama: 'Internet & Wi-Fi', deskripsi: 'Sinyal hilang, router lantai mati, koneksi lambat ekstrim', status_aktif: true },
  { id: 6, nama: 'Perabotan Kamar', deskripsi: 'Meja patah, lemari rusak, ranjang goyang, kursi patah', status_aktif: true },
  { id: 7, nama: 'Atap & Plafon', deskripsi: 'Rembesan bocor saat hujan, plafon retak atau melengkung', status_aktif: true },
  { id: 8, nama: 'Fasilitas Bersama', deskripsi: 'Dapur umum, dispenser, parkiran, mesin cuci bersama', status_aktif: true }
];

export const DEMO_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    judul: 'Pemeriksaan Rutin Saluran Air & Pembersihan Toren Utama',
    konten: 'Diberitahukan kepada seluruh penghuni bahwa hari Minggu pukul 09.00 - 11.30 WIB akan dilakukan pengurasan toren air.',
    kategori: 'Pemeliharaan',
    target_role: 'semua',
    penulis: 'Ibu Vania Raissa',
    tanggal_publikasi: todayIso,
    is_active: true,
    created_at: nowIso
  },
  {
    id: 2,
    judul: 'Pemeliharaan Akses Wi-Fi & Upgrade Bandwidth Lantai 2',
    konten: 'Pemasangan access point Wi-Fi 6 baru telah selesai di lorong lantai 2 dan 3.',
    kategori: 'Umum',
    target_role: 'penghuni',
    penulis: 'Ibu Vania Raissa',
    tanggal_publikasi: todayIso,
    is_active: true,
    created_at: nowIso
  }
];

export const DEMO_REPORTS: Report[] = [
  {
    id: 1,
    nomor_laporan: 'KSC-20261127-104',
    user_id: 'demo-penghuni-1',
    kategori_id: 4,
    lokasi: 'Kamar 204',
    nomor_kamar: '204',
    judul: 'AC Kamar Meneteskan Air',
    deskripsi: 'Unit indoor AC di atas meja belajar mulai meneteskan air sejak semalam dan terasa kurang dingin.',
    urgensi: 'tinggi',
    foto_path: null,
    status: 'Dijadwalkan',
    teknisi_id: 'demo-teknisi-1',
    jadwal_kunjungan: nowIso,
    catatan_pengelola: 'Mohon cek selang pembuangan dan cuci unit indoor.',
    alasan_penolakan: null,
    catatan_penyelesaian: null,
    foto_perbaikan_path: null,
    tanggal_penugasan: nowIso,
    tanggal_penyelesaian: null,
    created_at: nowIso,
    updated_at: nowIso,
    pelapor: { nama_lengkap: 'Nola Putri Utami', nomor_telepon: '082198765432' },
    kategori: { nama: 'AC & Sirkulasi Udara' },
    teknisi: { nama_lengkap: 'Pak Joko Siswanto', nomor_telepon: '087812345678', keahlian: 'Listrik, AC & Elektronika' },
    rating: null
  },
  {
    id: 2,
    nomor_laporan: 'KSC-20261125-219',
    user_id: 'demo-penghuni-1',
    kategori_id: 2,
    lokasi: 'Kamar Mandi Kamar 204',
    nomor_kamar: '204',
    judul: 'Keran Wastafel Longgar & Merembes',
    deskripsi: 'Keran air wastafel terus menetes meski sudah diputar kencang.',
    urgensi: 'sedang',
    foto_path: null,
    status: 'Selesai',
    teknisi_id: 'demo-teknisi-2',
    jadwal_kunjungan: nowIso,
    catatan_pengelola: 'Bawa seal tape dan cadangan keran kuningan.',
    alasan_penolakan: null,
    catatan_penyelesaian: 'Kran lama diganti dengan kran kuningan baru dan seal tape diperbarui. Sudah diuji tidak bocor.',
    foto_perbaikan_path: null,
    tanggal_penugasan: nowIso,
    tanggal_penyelesaian: nowIso,
    created_at: nowIso,
    updated_at: nowIso,
    pelapor: { nama_lengkap: 'Nola Putri Utami', nomor_telepon: '082198765432' },
    kategori: { nama: 'Sanitasi & Plumbing' },
    teknisi: { nama_lengkap: 'Pak Agus Santoso', nomor_telepon: '089612345678', keahlian: 'Plumbing, Sanitasi & Bangunan' },
    rating: { id: 1, report_id: 2, user_id: 'demo-penghuni-1', teknisi_id: 'demo-teknisi-2', rating: 5, ulasan: 'Cepat dan rapi sekali perbaikannya.', created_at: nowIso }
  }
];

export const DEMO_HISTORY: ReportStatusHistory[] = [
  {
    id: 1,
    report_id: 1,
    user_id: 'demo-penghuni-1',
    status: 'Menunggu',
    catatan: 'Laporan berhasil dibuat penghuni.',
    created_at: nowIso,
    user: { nama_lengkap: 'Nola Putri Utami', role: 'penghuni' }
  },
  {
    id: 2,
    report_id: 1,
    user_id: 'demo-pengelola-1',
    status: 'Dijadwalkan',
    catatan: 'Ditugaskan ke Pak Joko Siswanto untuk pengecekan unit indoor AC.',
    created_at: nowIso,
    user: { nama_lengkap: 'Ibu Vania Raissa', role: 'pengelola' }
  }
];

export const DEMO_COMMENTS: ReportComment[] = [
  {
    id: 1,
    report_id: 1,
    user_id: 'demo-penghuni-1',
    pesan: 'Saya ada di kamar setelah pukul 16.00 WIB ya Bu.',
    created_at: nowIso,
    user: { nama_lengkap: 'Nola Putri Utami', role: 'penghuni' }
  }
];
