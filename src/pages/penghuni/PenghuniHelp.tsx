import React from 'react';
import { AppLayout } from '../../components/AppLayout';
import { StatusBadge } from '../../components/Badges';
import { useApp } from '../../context/AppContext';
import type { ReportStatus } from '../../types/database';

const STATUS_GUIDE: { status: ReportStatus; desc: string }[] = [
  { status: 'Menunggu', desc: 'Laporan baru terkirim dan berada di antrean pemeriksaan pengelola kos.' },
  { status: 'Diverifikasi', desc: 'Pengelola telah memvalidasi kerusakan fasilitas resmi kos.' },
  { status: 'Dijadwalkan', desc: 'Petugas teknisi telah ditugaskan dan waktu estimasi kunjungan perbaikan telah ditentukan.' },
  { status: 'Sedang dikerjakan', desc: 'Teknisi sedang berada di lokasi melakukan perbaikan fisik fasilitas.' },
  { status: 'Selesai', desc: 'Perbaikan tuntas diselesaikan dengan bukti foto dan penghuni dapat memberikan ulasan bintang.' },
  { status: 'Ditolak', desc: 'Laporan ditolak disertai alasan wajib (misal bukan fasilitas resmi kos).' }
];

export const PenghuniHelp: React.FC = () => {
  const { appTheme } = useApp();

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Pusat Bantuan & Panduan Layanan
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Temukan panduan pelaporan kerusakan, arti 6 tahapan status, dan kontak siaga pengelola kos.
        </p>
      </div>

      <section className="mt-5 rounded-2xl bg-gradient-to-br from-teal-600 to-teal-800 p-5 sm:p-6 text-white shadow-sm">
        <h2 className="text-lg font-extrabold">Layanan Kontak Siaga Kos</h2>
        <p className="mt-1 text-sm text-teal-100">
          {appTheme.nama_kos} · {appTheme.alamat_kos}
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-white/20 pt-4 sm:grid-cols-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-100">
              WhatsApp Pengelola:
            </span>
            <p className="mt-0.5 text-base font-bold">{appTheme.telepon_pengelola}</p>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-100">
              Email Resmi:
            </span>
            <p className="mt-0.5 text-base font-bold">{appTheme.email_pengelola}</p>
          </div>
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold">Arti 6 Tahapan Status Penanganan</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {STATUS_GUIDE.map((item) => (
            <div key={item.status} className="rounded-xl border border-[#e9e5f5] p-3.5">
              <StatusBadge status={item.status} />
              <p className="mt-2 text-xs text-[#6b6684]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold">Pertanyaan yang Sering Diajukan (FAQ)</h2>
        <div className="mt-3 divide-y divide-[#e9e5f5]">
          <div className="py-3">
            <strong className="text-sm">Berapa lama rata-rata laporan kerusakan ditangani?</strong>
            <p className="mt-1 text-xs text-[#6b6684]">
              Untuk kategori DARURAT (korsleting, bau hangus, pipa pecah), penanganan dilakukan maksimal 1-2 jam. Untuk urgensi sedang dan rendah, teknisi meninjau dalam kurun waktu 1x24 jam kerja.
            </p>
          </div>
          <div className="py-3">
            <strong className="text-sm">Apakah perbaikan fasilitas kamar dikenakan biaya bagi penghuni?</strong>
            <p className="mt-1 text-xs text-[#6b6684]">
              Kerusakan fasilitas akibat usia pakai normal 100% GRATIS ditanggung pengelola. Biaya penggantian hanya dibebankan jika kerusakan terjadi karena kelalaian fatal penghuni.
            </p>
          </div>
          <div className="py-3">
            <strong className="text-sm">Bagaimana jika saya tidak sedang berada di kamar saat teknisi datang?</strong>
            <p className="mt-1 text-xs text-[#6b6684]">
              Pengelola dapat mendampingi teknisi masuk dengan izin tertulis penghuni via kolom tanggapan menggunakan kunci cadangan pos.
            </p>
          </div>
        </div>
      </section>
    </AppLayout>
  );
};
