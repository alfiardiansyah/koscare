import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge, UrgencyBadge } from '../../components/Badges';
import { useApp } from '../../context/AppContext';
import { fetchAnnouncements, fetchReports, fetchRoomByNumber } from '../../lib/dataService';
import { formatTanggalIndo } from '../../lib/date';
import type { Announcement, Report, Room } from '../../types/database';

export const PenghuniDashboard: React.FC = () => {
  const { profile, isFeatureEnabled } = useApp();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [roomInfo, setRoomInfo] = useState<Room | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;
    let active = true;
    Promise.all([
      fetchAnnouncements('penghuni'),
      fetchRoomByNumber(profile.nomor_kamar),
      fetchReports({ userId: profile.id })
    ])
      .then(([ann, room, reps]) => {
        if (!active) return;
        setAnnouncements(ann.slice(0, 3));
        setRoomInfo(room);
        setReports(reps);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [profile]);

  const total = reports.length;
  const pending = reports.filter((r) => r.status === 'Menunggu').length;
  const proses = reports.filter((r) =>
    ['Diverifikasi', 'Dijadwalkan', 'Sedang dikerjakan'].includes(r.status)
  ).length;
  const selesai = reports.filter((r) => r.status === 'Selesai').length;
  const recent = reports.slice(0, 5);

  return (
    <AppLayout>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
            Halo, {profile?.nama_lengkap}!
          </h1>
          <p className="text-sm text-[#6b6684]">
            Kamar {profile?.nomor_kamar || '-'} · Selamat datang di sistem pelaporan fasilitas KosCare.
          </p>
        </div>
        {isFeatureEnabled('buat_laporan') && (
          <Link
            to="/penghuni/laporan-buat"
            className="touch-target inline-flex items-center justify-center rounded-xl bg-[var(--btn-color)] px-4 py-2.5 text-sm font-bold text-white hover:opacity-95"
          >
            + Buat Laporan Kerusakan
          </Link>
        )}
      </div>

      {isFeatureEnabled('pengumuman') && announcements.length > 0 && (
        <section className="mt-5 rounded-2xl border border-teal-200 bg-teal-50 p-4 sm:p-5">
          <h2 className="text-sm font-extrabold text-teal-800">Pengumuman Kos Terkini</h2>
          <div className="mt-3 divide-y divide-teal-200/70">
            {announcements.map((an) => (
              <div key={an.id} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-sm font-bold text-teal-950">{an.judul}</p>
                <p className="mt-1 text-xs text-teal-800">{an.konten}</p>
                <span className="mt-1 block text-[11px] text-teal-700">
                  {formatTanggalIndo(an.tanggal_publikasi)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Stat Cards */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <div className="rounded-2xl border border-[#e9e5f5] bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">
            Total Laporan Saya
          </span>
          <p className="mt-1 text-2xl font-extrabold text-[#1e1b4b]">{total}</p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-amber-500 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">
            Menunggu Verifikasi
          </span>
          <p className="mt-1 text-2xl font-extrabold text-amber-600">{pending}</p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-sky-500 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">
            Sedang Diproses
          </span>
          <p className="mt-1 text-2xl font-extrabold text-sky-600">{proses}</p>
        </div>
        <div className="rounded-2xl border border-[#e9e5f5] border-l-4 border-l-emerald-500 bg-white p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#6b6684]">
            Selesai Diperbaiki
          </span>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">{selesai}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Recent Reports */}
        <section className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#1e1b4b]">Laporan Kerusakan Terbaru Saya</h2>
            <Link to="/penghuni/laporan-saya" className="text-xs font-bold text-[var(--primary-color)]">
              Lihat Semua →
            </Link>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-[#6b6684]">Memuat data...</p>
          ) : recent.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-[#6b6684]">Belum ada laporan kerusakan yang Anda kirimkan.</p>
              {isFeatureEnabled('buat_laporan') && (
                <Link
                  to="/penghuni/laporan-buat"
                  className="touch-target mt-3 inline-flex items-center rounded-xl border border-[#e9e5f5] px-4 py-2 text-xs font-semibold"
                >
                  + Buat Laporan Pertama
                </Link>
              )}
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="mt-4 space-y-3 md:hidden">
                {recent.map((r) => (
                  <div key={r.id} className="rounded-xl border border-[#e9e5f5] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#1e1b4b]">{r.nomor_laporan}</span>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="mt-1.5 text-sm font-bold text-[#1e1b4b]">{r.judul}</p>
                    <div className="mt-2 flex items-center justify-between text-xs text-[#6b6684]">
                      <span>{r.kategori?.nama || '-'}</span>
                      <UrgencyBadge urgensi={r.urgensi} />
                    </div>
                    <Link
                      to={`/penghuni/laporan/${r.id}`}
                      className="touch-target mt-3 inline-flex w-full items-center justify-center rounded-xl border border-[#e9e5f5] text-xs font-bold text-[#1e1b4b]"
                    >
                      Detail
                    </Link>
                  </div>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="mt-4 hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                      <th className="px-3 py-3">No. Tiket</th>
                      <th className="px-3 py-3">Judul Masalah</th>
                      <th className="px-3 py-3">Kategori</th>
                      <th className="px-3 py-3">Urgensi</th>
                      <th className="px-3 py-3">Status</th>
                      <th className="px-3 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((r) => (
                      <tr key={r.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                        <td className="px-3 py-3 font-mono text-xs font-bold">{r.nomor_laporan}</td>
                        <td className="px-3 py-3 font-medium">{r.judul}</td>
                        <td className="px-3 py-3 text-xs text-[#6b6684]">{r.kategori?.nama || '-'}</td>
                        <td className="px-3 py-3"><UrgencyBadge urgensi={r.urgensi} /></td>
                        <td className="px-3 py-3"><StatusBadge status={r.status} /></td>
                        <td className="px-3 py-3">
                          <Link
                            to={`/penghuni/laporan/${r.id}`}
                            className="inline-flex min-h-[36px] items-center rounded-lg border border-[#e9e5f5] px-3 text-xs font-semibold hover:bg-slate-100"
                          >
                            Detail
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>

        {/* Room Info Card */}
        {isFeatureEnabled('info_kamar') && (
          <aside className="rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#1e1b4b]">Kamar Anda</h2>
            <div className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between border-b border-[#e9e5f5] pb-2">
                <span className="text-[#6b6684]">Nomor Kamar:</span>
                <strong>Kamar {profile?.nomor_kamar || '-'}</strong>
              </div>
              {roomInfo && (
                <>
                  <div className="flex items-center justify-between border-b border-[#e9e5f5] pb-2">
                    <span className="text-[#6b6684]">Tipe Kamar:</span>
                    <strong>
                      {roomInfo.tipe} (Lt. {roomInfo.lantai})
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-[#6b6684]">Fasilitas Standar:</span>
                    <p className="mt-1 text-xs text-[#6b6684]">{roomInfo.fasilitas}</p>
                  </div>
                </>
              )}
            </div>
            {isFeatureEnabled('pusat_bantuan') && (
              <div className="mt-5 border-t border-[#e9e5f5] pt-4">
                <Link
                  to="/penghuni/bantuan"
                  className="touch-target inline-flex w-full items-center justify-center rounded-xl border border-[#e9e5f5] text-xs font-bold text-[#1e1b4b] hover:bg-slate-50"
                >
                  Bantuan & Kontak Darurat
                </Link>
              </div>
            )}
          </aside>
        )}
      </div>
    </AppLayout>
  );
};
