import { supabase, uploadReportPhoto } from './supabase';
import {
  DEFAULT_THEME,
  DEMO_ANNOUNCEMENTS,
  DEMO_CATEGORIES,
  DEMO_COMMENTS,
  DEMO_HISTORY,
  DEMO_PROFILES,
  DEMO_REPORTS,
  DEMO_ROOMS
} from './demoData';
import type {
  Announcement,
  AppTheme,
  Category,
  FeatureSetting,
  Profile,
  Report,
  ReportComment,
  ReportStatus,
  ReportStatusHistory,
  ReportUrgency,
  Room,
  RoomStatus,
  RoomType
} from '../types/database';
import { generateTicketNumber } from './date';

// Mutable in-memory demo store for preview without .env
const demoState = {
  rooms: [...DEMO_ROOMS],
  categories: [...DEMO_CATEGORIES],
  announcements: [...DEMO_ANNOUNCEMENTS],
  reports: [...DEMO_REPORTS],
  history: [...DEMO_HISTORY],
  comments: [...DEMO_COMMENTS]
};

export async function fetchAvailableRooms(): Promise<Room[]> {
  if (!supabase) {
    return demoState.rooms.filter((r) => r.status === 'tersedia');
  }
  const { data } = await supabase
    .from('rooms')
    .select('*')
    .eq('status', 'tersedia')
    .order('nomor_kamar', { ascending: true });
  return (data as Room[]) || [];
}

export async function fetchRooms(): Promise<Room[]> {
  if (!supabase) return [...demoState.rooms];
  const { data } = await supabase
    .from('rooms')
    .select('*, penghuni:profiles!rooms_penghuni_id_fkey(nama_lengkap)')
    .order('nomor_kamar', { ascending: true });
  return (data as Room[]) || [];
}

export async function createRoom(payload: {
  nomor_kamar: string;
  lantai: number;
  tipe: RoomType;
  harga_bulanan: number;
  fasilitas: string;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    if (demoState.rooms.some((r) => r.nomor_kamar === payload.nomor_kamar)) {
      return { error: 'Nomor kamar sudah terdaftar.' };
    }
    demoState.rooms.push({
      id: Date.now(),
      ...payload,
      status: 'tersedia',
      penghuni_id: null
    });
    return { error: null };
  }
  const { error } = await supabase.from('rooms').insert({ ...payload, status: 'tersedia' });
  return { error: error ? 'Nomor kamar sudah terdaftar atau input tidak valid.' : null };
}

export async function updateRoomStatus(id: number, status: RoomStatus): Promise<{ error: string | null }> {
  if (!supabase) {
    demoState.rooms = demoState.rooms.map((r) => (r.id === id ? { ...r, status } : r));
    return { error: null };
  }
  const { error } = await supabase.from('rooms').update({ status }).eq('id', id);
  return { error: error ? error.message : null };
}

export async function fetchRoomByNumber(nomorKamar: string | null): Promise<Room | null> {
  if (!nomorKamar) return null;
  if (!supabase) {
    return demoState.rooms.find((r) => r.nomor_kamar === nomorKamar) || null;
  }
  const { data } = await supabase.from('rooms').select('*').eq('nomor_kamar', nomorKamar).maybeSingle();
  return (data as Room) || null;
}

export async function fetchCategories(onlyActive = false): Promise<(Category & { total_laporan?: number })[]> {
  if (!supabase) {
    return demoState.categories
      .filter((c) => !onlyActive || c.status_aktif)
      .map((c) => ({
        ...c,
        total_laporan: demoState.reports.filter((r) => r.kategori_id === c.id).length
      }));
  }
  let q = supabase.from('categories').select('*').order('nama', { ascending: true });
  if (onlyActive) q = q.eq('status_aktif', true);
  const { data: cats } = await q;
  const { data: reps } = await supabase.from('reports').select('kategori_id');
  const counts = new Map<number, number>();
  for (const r of reps || []) {
    counts.set(r.kategori_id, (counts.get(r.kategori_id) || 0) + 1);
  }
  return ((cats as Category[]) || []).map((c) => ({
    ...c,
    total_laporan: counts.get(c.id) || 0
  }));
}

export async function createCategory(nama: string, deskripsi: string): Promise<{ error: string | null }> {
  if (!supabase) {
    demoState.categories.push({ id: Date.now(), nama, deskripsi, status_aktif: true });
    return { error: null };
  }
  const { error } = await supabase.from('categories').insert({ nama, deskripsi, status_aktif: true });
  return { error: error ? error.message : null };
}

export async function fetchReports(filters?: {
  userId?: string;
  teknisiId?: string;
  status?: string;
  kategoriId?: number;
  urgensi?: string;
  search?: string;
}): Promise<Report[]> {
  if (!supabase) {
    return demoState.reports
      .filter((r) => {
        if (filters?.userId && r.user_id !== filters.userId) return false;
        if (filters?.teknisiId && r.teknisi_id !== filters.teknisiId) return false;
        if (filters?.status && r.status !== filters.status) return false;
        if (filters?.kategoriId && r.kategori_id !== filters.kategoriId) return false;
        if (filters?.urgensi && r.urgensi !== filters.urgensi) return false;
        if (filters?.search) {
          const s = filters.search.toLowerCase();
          const match =
            r.judul.toLowerCase().includes(s) ||
            r.nomor_laporan.toLowerCase().includes(s) ||
            r.lokasi.toLowerCase().includes(s) ||
            (r.nomor_kamar || '').toLowerCase().includes(s) ||
            (r.pelapor?.nama_lengkap || '').toLowerCase().includes(s);
          if (!match) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  let q = supabase
    .from('reports')
    .select(
      `*,
       pelapor:profiles!reports_user_id_fkey(nama_lengkap, nomor_telepon),
       kategori:categories!reports_kategori_id_fkey(nama),
       teknisi:profiles!reports_teknisi_id_fkey(nama_lengkap, nomor_telepon, keahlian),
       rating:service_ratings(*)`
    )
    .order('created_at', { ascending: false });

  if (filters?.userId) q = q.eq('user_id', filters.userId);
  if (filters?.teknisiId) q = q.eq('teknisi_id', filters.teknisiId);
  if (filters?.status) q = q.eq('status', filters.status);
  if (filters?.kategoriId) q = q.eq('kategori_id', filters.kategoriId);
  if (filters?.urgensi) q = q.eq('urgensi', filters.urgensi);

  const { data } = await q;
  let rows = ((data as unknown as Report[]) || []).map((r) => ({
    ...r,
    rating: Array.isArray(r.rating) ? r.rating[0] || null : r.rating || null
  }));

  if (filters?.search) {
    const s = filters.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.judul.toLowerCase().includes(s) ||
        r.nomor_laporan.toLowerCase().includes(s) ||
        r.lokasi.toLowerCase().includes(s) ||
        (r.nomor_kamar || '').toLowerCase().includes(s) ||
        (r.pelapor?.nama_lengkap || '').toLowerCase().includes(s)
    );
  }

  return rows;
}

export async function fetchReportDetail(reportId: number): Promise<{
  report: Report | null;
  history: ReportStatusHistory[];
  comments: ReportComment[];
}> {
  if (!supabase) {
    const report = demoState.reports.find((r) => r.id === reportId) || null;
    const history = demoState.history.filter((h) => h.report_id === reportId);
    const comments = demoState.comments.filter((c) => c.report_id === reportId);
    return { report, history, comments };
  }

  const [{ data: reportData }, { data: histData }, { data: commData }] = await Promise.all([
    supabase
      .from('reports')
      .select(
        `*,
         pelapor:profiles!reports_user_id_fkey(nama_lengkap, nomor_telepon),
         kategori:categories!reports_kategori_id_fkey(nama),
         teknisi:profiles!reports_teknisi_id_fkey(nama_lengkap, nomor_telepon, keahlian),
         rating:service_ratings(*)`
      )
      .eq('id', reportId)
      .maybeSingle(),
    supabase
      .from('report_status_history')
      .select('*, user:profiles!report_status_history_user_id_fkey(nama_lengkap, role)')
      .eq('report_id', reportId)
      .order('created_at', { ascending: true }),
    supabase
      .from('report_comments')
      .select('*, user:profiles!report_comments_user_id_fkey(nama_lengkap, role)')
      .eq('report_id', reportId)
      .order('created_at', { ascending: true })
  ]);

  const rawReport = reportData as unknown as Report | null;
  const report = rawReport
    ? {
        ...rawReport,
        rating: Array.isArray(rawReport.rating) ? rawReport.rating[0] || null : rawReport.rating || null
      }
    : null;

  return {
    report,
    history: (histData as unknown as ReportStatusHistory[]) || [],
    comments: (commData as unknown as ReportComment[]) || []
  };
}

export async function createReport(payload: {
  user: Profile;
  judul: string;
  kategori_id: number;
  lokasi: string;
  urgensi: ReportUrgency;
  deskripsi: string;
  fotoFile?: File | null;
}): Promise<{ id: number | null; error: string | null }> {
  let fotoPath: string | null = null;
  if (payload.fotoFile) {
    const uploaded = await uploadReportPhoto(payload.fotoFile, 'reports', payload.user.id);
    if (uploaded.error) return { id: null, error: uploaded.error };
    fotoPath = uploaded.path;
  }

  const nomorLaporan = generateTicketNumber();

  if (!supabase) {
    const id = Date.now();
    const cat = demoState.categories.find((c) => c.id === payload.kategori_id);
    const now = new Date().toISOString();
    demoState.reports.unshift({
      id,
      nomor_laporan: nomorLaporan,
      user_id: payload.user.id,
      kategori_id: payload.kategori_id,
      lokasi: payload.lokasi,
      nomor_kamar: payload.user.nomor_kamar,
      judul: payload.judul,
      deskripsi: payload.deskripsi,
      urgensi: payload.urgensi,
      foto_path: fotoPath,
      status: 'Menunggu',
      teknisi_id: null,
      jadwal_kunjungan: null,
      catatan_pengelola: null,
      alasan_penolakan: null,
      catatan_penyelesaian: null,
      foto_perbaikan_path: null,
      tanggal_penugasan: null,
      tanggal_penyelesaian: null,
      created_at: now,
      updated_at: now,
      pelapor: { nama_lengkap: payload.user.nama_lengkap, nomor_telepon: payload.user.nomor_telepon },
      kategori: { nama: cat?.nama || 'Lainnya' },
      teknisi: null,
      rating: null
    });
    demoState.history.push({
      id: Date.now() + 1,
      report_id: id,
      user_id: payload.user.id,
      status: 'Menunggu',
      catatan: 'Laporan berhasil dibuat penghuni.',
      created_at: now,
      user: { nama_lengkap: payload.user.nama_lengkap, role: payload.user.role }
    });
    return { id, error: null };
  }

  const { data: inserted, error } = await supabase
    .from('reports')
    .insert({
      nomor_laporan: nomorLaporan,
      user_id: payload.user.id,
      kategori_id: payload.kategori_id,
      lokasi: payload.lokasi,
      nomor_kamar: payload.user.nomor_kamar,
      judul: payload.judul,
      deskripsi: payload.deskripsi,
      urgensi: payload.urgensi,
      foto_path: fotoPath,
      status: 'Menunggu'
    })
    .select('id')
    .single();

  if (error || !inserted) {
    return { id: null, error: error?.message || 'Gagal menyimpan laporan.' };
  }

  await Promise.all([
    supabase.from('report_status_history').insert({
      report_id: inserted.id,
      user_id: payload.user.id,
      status: 'Menunggu',
      catatan: 'Laporan berhasil dibuat penghuni.'
    }),
    supabase.from('activity_logs').insert({
      user_id: payload.user.id,
      aksi: 'Buat Laporan',
      detail: `Membuat laporan ${nomorLaporan} (${payload.judul})`
    }),
    supabase.from('notifications').insert({
      user_id: null,
      target_role: 'pengelola',
      report_id: inserted.id,
      judul: 'Laporan Kerusakan Baru',
      pesan: `Penghuni kamar ${payload.user.nomor_kamar || '-'} melaporkan: ${payload.judul}`
    })
  ]);

  return { id: inserted.id, error: null };
}

export async function addReportComment(
  report: Report,
  user: Profile,
  pesan: string
): Promise<{ error: string | null }> {
  if (!supabase) {
    demoState.comments.push({
      id: Date.now(),
      report_id: report.id,
      user_id: user.id,
      pesan,
      created_at: new Date().toISOString(),
      user: { nama_lengkap: user.nama_lengkap, role: user.role }
    });
    return { error: null };
  }

  const { error } = await supabase.from('report_comments').insert({
    report_id: report.id,
    user_id: user.id,
    pesan
  });

  if (!error) {
    const targetRole = user.role === 'penghuni' ? 'pengelola' : 'penghuni';
    await supabase.from('notifications').insert({
      user_id: targetRole === 'penghuni' ? report.user_id : null,
      target_role: targetRole,
      report_id: report.id,
      judul: user.role === 'penghuni' ? 'Tanggapan Penghuni Baru' : 'Tanggapan Pengelola',
      pesan: `${user.nama_lengkap} menanggapi tiket ${report.nomor_laporan}`
    });
  }

  return { error: error ? error.message : null };
}

export async function submitServiceRating(
  report: Report,
  userId: string,
  rating: number,
  ulasan: string
): Promise<{ error: string | null }> {
  if (!supabase) {
    demoState.reports = demoState.reports.map((r) =>
      r.id === report.id
        ? {
            ...r,
            rating: {
              id: Date.now(),
              report_id: report.id,
              user_id: userId,
              teknisi_id: report.teknisi_id,
              rating,
              ulasan,
              created_at: new Date().toISOString()
            }
          }
        : r
    );
    return { error: null };
  }

  const { error } = await supabase.from('service_ratings').upsert(
    {
      report_id: report.id,
      user_id: userId,
      teknisi_id: report.teknisi_id,
      rating,
      ulasan
    },
    { onConflict: 'report_id' }
  );

  return { error: error ? error.message : null };
}

export async function verifyReport(report: Report, pengelola: Profile): Promise<{ error: string | null }> {
  return updateReportStep(report, pengelola, 'Diverifikasi', 'Laporan telah diverifikasi oleh pengelola.', {});
}

export async function assignTechnician(
  report: Report,
  pengelola: Profile,
  teknisiId: string,
  jadwalKunjungan: string,
  catatanPengelola: string
): Promise<{ error: string | null }> {
  const isoJadwal = jadwalKunjungan ? new Date(jadwalKunjungan).toISOString() : null;
  return updateReportStep(
    report,
    pengelola,
    'Dijadwalkan',
    `Ditugaskan ke teknisi dengan jadwal: ${jadwalKunjungan || 'Segera'}. Catatan: ${catatanPengelola || '-'}`,
    {
      teknisi_id: teknisiId,
      jadwal_kunjungan: isoJadwal,
      catatan_pengelola: catatanPengelola,
      tanggal_penugasan: new Date().toISOString()
    }
  );
}

export async function rejectReport(
  report: Report,
  pengelola: Profile,
  alasan: string
): Promise<{ error: string | null }> {
  return updateReportStep(report, pengelola, 'Ditolak', `Laporan ditolak. Alasan: ${alasan}`, {
    alasan_penolakan: alasan
  });
}

export async function startWork(report: Report, teknisi: Profile): Promise<{ error: string | null }> {
  return updateReportStep(
    report,
    teknisi,
    'Sedang dikerjakan',
    'Teknisi telah tiba di lokasi dan memulai perbaikan fisik.',
    {}
  );
}

export async function completeWork(
  report: Report,
  teknisi: Profile,
  catatanPenyelesaian: string,
  fotoFile?: File | null
): Promise<{ error: string | null }> {
  let fotoPerbaikanPath: string | null = null;
  if (fotoFile) {
    const uploaded = await uploadReportPhoto(fotoFile, 'repairs', teknisi.id);
    if (uploaded.error) return { error: uploaded.error };
    fotoPerbaikanPath = uploaded.path;
  }

  return updateReportStep(
    report,
    teknisi,
    'Selesai',
    `Pekerjaan fisik selesai diperbaiki. Catatan: ${catatanPenyelesaian}`,
    {
      catatan_penyelesaian: catatanPenyelesaian,
      foto_perbaikan_path: fotoPerbaikanPath,
      tanggal_penyelesaian: new Date().toISOString()
    }
  );
}

async function updateReportStep(
  report: Report,
  actor: Profile,
  status: ReportStatus,
  historyNote: string,
  extraFields: Partial<Report>
): Promise<{ error: string | null }> {
  if (!supabase) {
    const now = new Date().toISOString();
    const assignedTech = extraFields.teknisi_id
      ? DEMO_PROFILES.find((p) => p.id === extraFields.teknisi_id) || null
      : report.teknisi || null;

    demoState.reports = demoState.reports.map((r) =>
      r.id === report.id
        ? {
            ...r,
            ...extraFields,
            status,
            updated_at: now,
            teknisi: assignedTech
              ? {
                  nama_lengkap: assignedTech.nama_lengkap,
                  nomor_telepon: assignedTech.nomor_telepon,
                  keahlian: assignedTech.keahlian
                }
              : r.teknisi
          }
        : r
    );
    demoState.history.push({
      id: Date.now(),
      report_id: report.id,
      user_id: actor.id,
      status,
      catatan: historyNote,
      created_at: now,
      user: { nama_lengkap: actor.nama_lengkap, role: actor.role }
    });
    return { error: null };
  }

  const { error } = await supabase
    .from('reports')
    .update({ status, ...extraFields })
    .eq('id', report.id);

  if (error) return { error: error.message };

  await supabase.from('report_status_history').insert({
    report_id: report.id,
    user_id: actor.id,
    status,
    catatan: historyNote
  });

  await supabase.from('notifications').insert({
    user_id: report.user_id,
    target_role: 'penghuni',
    report_id: report.id,
    judul: `Status Tiket: ${status}`,
    pesan: `Tiket ${report.nomor_laporan} diperbarui menjadi ${status}.`
  });

  return { error: null };
}

export async function fetchPenghuniList(): Promise<(Profile & { total_laporan: number })[]> {
  if (!supabase) {
    return DEMO_PROFILES.filter((p) => p.role === 'penghuni').map((p) => ({
      ...p,
      total_laporan: demoState.reports.filter((r) => r.user_id === p.id).length
    }));
  }

  const [{ data: users }, { data: reps }] = await Promise.all([
    supabase.from('profiles').select('*').eq('role', 'penghuni').order('created_at', { ascending: false }),
    supabase.from('reports').select('user_id')
  ]);

  const counts = new Map<string, number>();
  for (const r of reps || []) {
    counts.set(r.user_id, (counts.get(r.user_id) || 0) + 1);
  }

  return ((users as Profile[]) || []).map((u) => ({
    ...u,
    total_laporan: counts.get(u.id) || 0
  }));
}

export async function togglePenghuniStatus(userId: string, nextStatus: boolean): Promise<{ error: string | null }> {
  if (!supabase) {
    const target = DEMO_PROFILES.find((p) => p.id === userId);
    if (target) target.status_aktif = nextStatus;
    return { error: null };
  }
  const { error } = await supabase
    .from('profiles')
    .update({ status_aktif: nextStatus })
    .eq('id', userId)
    .eq('role', 'penghuni');
  return { error: error ? error.message : null };
}

export interface TeknisiStats extends Profile {
  tugas_aktif: number;
  tugas_selesai: number;
  avg_rating: number | null;
}

export async function fetchTeknisiList(): Promise<TeknisiStats[]> {
  if (!supabase) {
    return DEMO_PROFILES.filter((p) => p.role === 'teknisi').map((t) => {
      const assigned = demoState.reports.filter((r) => r.teknisi_id === t.id);
      const ratings = assigned.map((r) => r.rating?.rating).filter((n): n is number => typeof n === 'number');
      return {
        ...t,
        tugas_aktif: assigned.filter((r) => r.status === 'Dijadwalkan' || r.status === 'Sedang dikerjakan').length,
        tugas_selesai: assigned.filter((r) => r.status === 'Selesai').length,
        avg_rating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null
      };
    });
  }

  const [{ data: techs }, { data: reps }, { data: ratings }] = await Promise.all([
    supabase.from('profiles').select('*').eq('role', 'teknisi').order('nama_lengkap', { ascending: true }),
    supabase.from('reports').select('teknisi_id, status'),
    supabase.from('service_ratings').select('teknisi_id, rating')
  ]);

  return ((techs as Profile[]) || []).map((t) => {
    const myReps = (reps || []).filter((r) => r.teknisi_id === t.id);
    const myRatings = (ratings || []).filter((r) => r.teknisi_id === t.id).map((r) => r.rating);
    return {
      ...t,
      tugas_aktif: myReps.filter((r) => r.status === 'Dijadwalkan' || r.status === 'Sedang dikerjakan').length,
      tugas_selesai: myReps.filter((r) => r.status === 'Selesai').length,
      avg_rating: myRatings.length ? myRatings.reduce((a, b) => a + b, 0) / myRatings.length : null
    };
  });
}

export async function createTeknisiAccount(
  accessToken: string | undefined,
  payload: {
    nama_lengkap: string;
    email: string;
    nomor_telepon: string;
    keahlian: string;
    password?: string;
  }
): Promise<{ error: string | null }> {
  if (!supabase) {
    DEMO_PROFILES.push({
      id: `demo-teknisi-${Date.now()}`,
      nama_lengkap: payload.nama_lengkap,
      email: payload.email.trim().toLowerCase(),
      nomor_telepon: payload.nomor_telepon,
      role: 'teknisi',
      nomor_kamar: null,
      keahlian: payload.keahlian,
      status_aktif: true,
      must_change_password: false,
      created_at: new Date().toISOString()
    });
    return { error: null };
  }

  if (!accessToken) {
    return { error: 'Sesi autentikasi tidak ditemukan.' };
  }

  const resp = await fetch('/api/create-user', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`
    },
    body: JSON.stringify({ ...payload, role: 'teknisi' })
  });

  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    return { error: data.error || 'Gagal mendaftarkan teknisi.' };
  }
  return { error: null };
}

export async function fetchAnnouncements(targetRole?: 'penghuni' | 'teknisi'): Promise<Announcement[]> {
  if (!supabase) {
    return demoState.announcements.filter(
      (a) => a.is_active && (!targetRole || a.target_role === 'semua' || a.target_role === targetRole)
    );
  }
  let q = supabase.from('announcements').select('*').order('created_at', { ascending: false });
  if (targetRole) {
    q = q.eq('is_active', true).in('target_role', ['semua', targetRole]);
  }
  const { data } = await q;
  return (data as Announcement[]) || [];
}

export async function createAnnouncement(payload: {
  judul: string;
  konten: string;
  kategori: Announcement['kategori'];
  target_role: Announcement['target_role'];
  penulis: string;
}): Promise<{ error: string | null }> {
  if (!supabase) {
    demoState.announcements.unshift({
      id: Date.now(),
      ...payload,
      tanggal_publikasi: new Date().toISOString().slice(0, 10),
      is_active: true,
      created_at: new Date().toISOString()
    });
    return { error: null };
  }
  const { error } = await supabase.from('announcements').insert({
    ...payload,
    is_active: true
  });
  return { error: error ? error.message : null };
}

export async function deleteAnnouncement(id: number): Promise<{ error: string | null }> {
  if (!supabase) {
    demoState.announcements = demoState.announcements.filter((a) => a.id !== id);
    return { error: null };
  }
  const { error } = await supabase.from('announcements').delete().eq('id', id);
  return { error: error ? error.message : null };
}

export async function saveAppTheme(theme: AppTheme): Promise<{ error: string | null }> {
  if (!supabase) return { error: null };
  const entries = Object.entries(theme).map(([setting_key, setting_value]) => ({
    setting_key,
    setting_value: String(setting_value)
  }));
  const { error } = await supabase.from('app_settings').upsert(entries, { onConflict: 'setting_key' });
  return { error: error ? error.message : null };
}

export async function resetAppTheme(): Promise<{ theme: AppTheme; error: string | null }> {
  const err = await saveAppTheme(DEFAULT_THEME);
  return { theme: DEFAULT_THEME, error: err.error };
}

export async function saveFeatureSettings(features: FeatureSetting[]): Promise<{ error: string | null }> {
  if (!supabase) return { error: null };
  const payload = features.map((f) => ({
    feature_key: f.feature_key,
    is_enabled: f.is_enabled,
    keterangan: f.keterangan
  }));
  const { error } = await supabase.from('feature_settings').upsert(payload, { onConflict: 'feature_key' });
  return { error: error ? error.message : null };
}

export async function updateOwnPhone(userId: string, nomorTelepon: string): Promise<{ error: string | null }> {
  if (!supabase) {
    const p = DEMO_PROFILES.find((u) => u.id === userId);
    if (p) p.nomor_telepon = nomorTelepon;
    return { error: null };
  }
  const { error } = await supabase
    .from('profiles')
    .update({ nomor_telepon: nomorTelepon })
    .eq('id', userId);
  return { error: error ? error.message : null };
}

export async function updateOwnPassword(newPassword: string, userId?: string): Promise<{ error: string | null }> {
  if (!supabase) return { error: null };
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: error.message };
  if (userId) {
    await supabase.from('profiles').update({ must_change_password: false }).eq('id', userId);
  }
  return { error: null };
}
