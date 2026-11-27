import React, { useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { fetchReports } from '../../lib/dataService';

function sanitizeCsvCell(value: string): string {
  const str = value ?? '';
  // Neutralize spreadsheet formula injection
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export const PengelolaExport: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    setDownloading(true);
    try {
      const rows = await fetchReports({ status: statusFilter || undefined });
      const headers = [
        'Nomor Laporan',
        'Nama Penghuni',
        'Kamar',
        'Kategori',
        'Judul Masalah',
        'Urgensi',
        'Status',
        'Teknisi',
        'Tanggal Lapor',
        'Tanggal Selesai'
      ];
      const lines = [
        headers.map(sanitizeCsvCell).join(','),
        ...rows.map((r) =>
          [
            r.nomor_laporan,
            r.pelapor?.nama_lengkap || '-',
            r.nomor_kamar || '-',
            r.kategori?.nama || '-',
            r.judul,
            r.urgensi,
            r.status,
            r.teknisi?.nama_lengkap || '-',
            r.created_at,
            r.tanggal_penyelesaian || '-'
          ]
            .map((v) => sanitizeCsvCell(String(v)))
            .join(',')
        )
      ];

      const csvContent = '\uFEFF' + lines.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `koscare_laporan_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">
          Ekspor Data Laporan Kerusakan
        </h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Unduh rekapitulasi data laporan kerusakan kos ke format file spreadsheet CSV (kompatibel dengan Microsoft Excel dan Google Sheets).
        </p>
      </div>

      <div className="mt-5 max-w-xl rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold">Pilih Filter Ekspor</h2>
        <form onSubmit={handleDownload} className="mt-4 space-y-4">
          <div>
            <label htmlFor="exp-status" className="mb-1 block text-xs font-semibold">
              Filter Berdasarkan Status
            </label>
            <select
              id="exp-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
            >
              <option value="">-- Semua Status Laporan --</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diverifikasi">Diverifikasi</option>
              <option value="Dijadwalkan">Dijadwalkan</option>
              <option value="Sedang dikerjakan">Sedang dikerjakan</option>
              <option value="Selesai">Selesai</option>
              <option value="Ditolak">Ditolak</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={downloading}
            className="touch-target rounded-xl bg-[var(--btn-color)] px-5 py-2.5 text-sm font-bold text-white"
          >
            {downloading ? 'Menyiapkan CSV...' : 'Unduh File CSV (.csv)'}
          </button>
        </form>
      </div>
    </AppLayout>
  );
};
