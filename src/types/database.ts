export type UserRole = 'pengelola' | 'penghuni' | 'teknisi';
export type RoomType = 'Standard' | 'Deluxe' | 'VIP';
export type RoomStatus = 'tersedia' | 'terisi' | 'pemeliharaan';
export type ReportUrgency = 'rendah' | 'sedang' | 'tinggi' | 'darurat';
export type ReportStatus =
  | 'Menunggu'
  | 'Diverifikasi'
  | 'Dijadwalkan'
  | 'Sedang dikerjakan'
  | 'Selesai'
  | 'Ditolak';

export interface Profile {
  id: string;
  nama_lengkap: string;
  email: string;
  nomor_telepon: string;
  role: UserRole;
  nomor_kamar: string | null;
  keahlian: string | null;
  status_aktif: boolean;
  must_change_password: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Room {
  id: number;
  nomor_kamar: string;
  lantai: number;
  tipe: RoomType;
  harga_bulanan: number;
  status: RoomStatus;
  fasilitas: string;
  penghuni_id: string | null;
  penghuni?: { nama_lengkap: string } | null;
}

export interface Category {
  id: number;
  nama: string;
  deskripsi: string | null;
  status_aktif: boolean;
}

export interface Report {
  id: number;
  nomor_laporan: string;
  user_id: string;
  kategori_id: number;
  lokasi: string;
  nomor_kamar: string | null;
  judul: string;
  deskripsi: string;
  urgensi: ReportUrgency;
  foto_path: string | null;
  status: ReportStatus;
  teknisi_id: string | null;
  jadwal_kunjungan: string | null;
  catatan_pengelola: string | null;
  alasan_penolakan: string | null;
  catatan_penyelesaian: string | null;
  foto_perbaikan_path: string | null;
  tanggal_penugasan: string | null;
  tanggal_penyelesaian: string | null;
  created_at: string;
  updated_at: string;
  pelapor?: { nama_lengkap: string; nomor_telepon: string } | null;
  kategori?: { nama: string } | null;
  teknisi?: { nama_lengkap: string; nomor_telepon: string; keahlian?: string | null } | null;
  rating?: ServiceRating | null;
}

export interface ReportStatusHistory {
  id: number;
  report_id: number;
  user_id: string;
  status: ReportStatus;
  catatan: string | null;
  created_at: string;
  user?: { nama_lengkap: string; role: UserRole } | null;
}

export interface ReportComment {
  id: number;
  report_id: number;
  user_id: string;
  pesan: string;
  created_at: string;
  user?: { nama_lengkap: string; role: UserRole } | null;
}

export interface ServiceRating {
  id: number;
  report_id: number;
  user_id: string;
  teknisi_id: string | null;
  rating: number;
  ulasan: string | null;
  created_at: string;
}

export interface Announcement {
  id: number;
  judul: string;
  konten: string;
  kategori: 'Umum' | 'Pemeliharaan' | 'Darurat' | 'Info Pembayaran';
  target_role: 'semua' | 'penghuni' | 'teknisi';
  penulis: string;
  tanggal_publikasi: string;
  is_active: boolean;
  created_at: string;
}

export interface AppTheme {
  nama_aplikasi: string;
  warna_utama: string;
  warna_sekunder: string;
  warna_aksen: string;
  warna_latar: string;
  warna_tombol: string;
  mode_bawaan: string;
  nama_kos: string;
  alamat_kos: string;
  telepon_pengelola: string;
  email_pengelola: string;
}

export interface FeatureSetting {
  id: number;
  feature_key: string;
  is_enabled: boolean;
  keterangan: string;
}
