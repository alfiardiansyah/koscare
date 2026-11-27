import React, { useEffect, useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { RoomStatusBadge } from '../../components/Badges';
import { createRoom, fetchRooms, updateRoomStatus } from '../../lib/dataService';
import type { Room, RoomStatus, RoomType } from '../../types/database';

export const PengelolaRooms: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [nomor, setNomor] = useState('');
  const [lantai, setLantai] = useState(1);
  const [tipe, setTipe] = useState<RoomType>('Standard');
  const [harga, setHarga] = useState('');
  const [fasilitas, setFasilitas] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = () => fetchRooms().then(setRooms);
  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const hargaNum = Number(harga);
    if (!nomor.trim() || hargaNum <= 0) {
      setError('Nomor kamar dan harga bulanan wajib diisi dengan benar.');
      return;
    }
    const res = await createRoom({
      nomor_kamar: nomor.trim(),
      lantai,
      tipe,
      harga_bulanan: hargaNum,
      fasilitas: fasilitas.trim()
    });
    if (res.error) setError(res.error);
    else {
      setMessage(`Kamar ${nomor.trim()} berhasil ditambahkan!`);
      setNomor('');
      setHarga('');
      setFasilitas('');
      await load();
    }
  };

  const handleStatusChange = async (id: number, status: RoomStatus) => {
    await updateRoomStatus(id, status);
    setMessage('Status kamar berhasil diperbarui.');
    await load();
  };

  return (
    <AppLayout>
      <div>
        <h1 className="text-xl font-extrabold text-[#1e1b4b] sm:text-2xl">Manajemen Kamar Hunian</h1>
        <p className="mt-1 text-sm text-[#6b6684]">
          Kelola ketersediaan kamar, tipe, fasilitas, dan penghuni terdaftar.
        </p>
      </div>

      {message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
          {error}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-[#e9e5f5] bg-white p-4 sm:p-5 shadow-sm lg:col-span-2">
          <h2 className="text-base font-bold">Daftar Kamar Kos</h2>

          {/* Mobile Cards */}
          <div className="mt-4 space-y-3 md:hidden">
            {rooms.map((km) => (
              <div key={km.id} className="rounded-xl border border-[#e9e5f5] p-3.5">
                <div className="flex items-center justify-between">
                  <strong className="text-sm">Kamar {km.nomor_kamar} (Lt. {km.lantai})</strong>
                  <RoomStatusBadge status={km.status} />
                </div>
                <p className="mt-1 text-xs text-[#6b6684]">
                  {km.tipe} · Rp {km.harga_bulanan.toLocaleString('id-ID')}/bln
                </p>
                <p className="mt-1 text-xs">Penghuni: {km.penghuni?.nama_lengkap || '-'}</p>
                <select
                  aria-label={`Ubah status kamar ${km.nomor_kamar}`}
                  value={km.status}
                  onChange={(e) => handleStatusChange(km.id, e.target.value as RoomStatus)}
                  className="min-h-[44px] mt-2.5 w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
                >
                  <option value="tersedia">Tersedia</option>
                  <option value="terisi">Terisi</option>
                  <option value="pemeliharaan">Pemeliharaan</option>
                </select>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e9e5f5] bg-slate-50 text-xs font-bold text-[#6b6684]">
                  <th className="px-3 py-3">Nomor</th>
                  <th className="px-3 py-3">Lantai</th>
                  <th className="px-3 py-3">Tipe</th>
                  <th className="px-3 py-3">Harga / Bulan</th>
                  <th className="px-3 py-3">Penghuni</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rooms.map((km) => (
                  <tr key={km.id} className="border-b border-[#e9e5f5] hover:bg-slate-50">
                    <td className="px-3 py-3 font-bold">{km.nomor_kamar}</td>
                    <td className="px-3 py-3 text-xs">Lt. {km.lantai}</td>
                    <td className="px-3 py-3 text-xs">{km.tipe}</td>
                    <td className="px-3 py-3 text-xs">Rp {km.harga_bulanan.toLocaleString('id-ID')}</td>
                    <td className="px-3 py-3 text-xs">{km.penghuni?.nama_lengkap || '-'}</td>
                    <td className="px-3 py-3"><RoomStatusBadge status={km.status} /></td>
                    <td className="px-3 py-3">
                      <select
                        aria-label={`Ubah status kamar ${km.nomor_kamar}`}
                        value={km.status}
                        onChange={(e) => handleStatusChange(km.id, e.target.value as RoomStatus)}
                        className="min-h-[36px] rounded-lg border border-[#e9e5f5] bg-white px-2 text-xs"
                      >
                        <option value="tersedia">Tersedia</option>
                        <option value="terisi">Terisi</option>
                        <option value="pemeliharaan">Pemeliharaan</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="h-fit rounded-2xl border border-[#e9e5f5] bg-white p-5 shadow-sm">
          <h2 className="text-base font-bold">Tambah Kamar Baru</h2>
          <form onSubmit={handleAdd} className="mt-4 space-y-3">
            <div>
              <label htmlFor="km-nomor" className="mb-1 block text-xs font-semibold">Nomor Kamar</label>
              <input
                id="km-nomor"
                type="text"
                value={nomor}
                onChange={(e) => setNomor(e.target.value)}
                placeholder="Contoh: 104"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="km-lantai" className="mb-1 block text-xs font-semibold">Lantai</label>
              <input
                id="km-lantai"
                type="number"
                min={1}
                max={10}
                value={lantai}
                onChange={(e) => setLantai(Number(e.target.value))}
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="km-tipe" className="mb-1 block text-xs font-semibold">Tipe Kamar</label>
              <select
                id="km-tipe"
                value={tipe}
                onChange={(e) => setTipe(e.target.value as RoomType)}
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] bg-white px-3 text-sm"
              >
                <option value="Standard">Standard</option>
                <option value="Deluxe">Deluxe</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
            <div>
              <label htmlFor="km-harga" className="mb-1 block text-xs font-semibold">Harga Sewa / Bulan (Rp)</label>
              <input
                id="km-harga"
                type="number"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
                placeholder="1500000"
                required
                className="min-h-[44px] w-full rounded-xl border border-[#e9e5f5] px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="km-fas" className="mb-1 block text-xs font-semibold">Fasilitas Kamar</label>
              <textarea
                id="km-fas"
                rows={3}
                value={fasilitas}
                onChange={(e) => setFasilitas(e.target.value)}
                placeholder="Kasur, lemari, meja belajar, AC..."
                className="w-full rounded-xl border border-[#e9e5f5] p-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="touch-target w-full rounded-xl bg-[var(--btn-color)] py-2.5 text-sm font-bold text-white"
            >
              Simpan Kamar
            </button>
          </form>
        </section>
      </div>
    </AppLayout>
  );
};
