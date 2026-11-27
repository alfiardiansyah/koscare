import React from 'react';
import type { ReportStatus, ReportUrgency, RoomStatus } from '../types/database';

const STATUS_CLASSES: Record<ReportStatus, string> = {
  Menunggu: 'bg-amber-100 text-amber-900 border-amber-200',
  Diverifikasi: 'bg-indigo-100 text-indigo-900 border-indigo-200',
  Dijadwalkan: 'bg-purple-100 text-purple-900 border-purple-200',
  'Sedang dikerjakan': 'bg-sky-100 text-sky-900 border-sky-200',
  Selesai: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  Ditolak: 'bg-rose-100 text-rose-900 border-rose-200'
};

const URGENCY_CLASSES: Record<ReportUrgency, string> = {
  darurat: 'bg-rose-100 text-rose-900 border-rose-200 font-extrabold',
  tinggi: 'bg-orange-100 text-orange-900 border-orange-200',
  sedang: 'bg-amber-100 text-amber-900 border-amber-200',
  rendah: 'bg-slate-100 text-slate-700 border-slate-200'
};

const ROOM_CLASSES: Record<RoomStatus, string> = {
  tersedia: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  terisi: 'bg-sky-100 text-sky-900 border-sky-200',
  pemeliharaan: 'bg-amber-100 text-amber-900 border-amber-200'
};

export const StatusBadge: React.FC<{ status: ReportStatus; large?: boolean }> = ({ status, large }) => (
  <span
    className={`inline-flex items-center rounded-md border font-bold ${STATUS_CLASSES[status] || 'bg-slate-100 text-slate-700'} ${
      large ? 'px-3.5 py-1.5 text-sm' : 'px-2 py-1 text-[11px]'
    }`}
  >
    {status}
  </span>
);

export const UrgencyBadge: React.FC<{ urgensi: ReportUrgency }> = ({ urgensi }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-bold capitalize ${
      URGENCY_CLASSES[urgensi] || 'bg-slate-100 text-slate-700'
    }`}
  >
    {urgensi}
  </span>
);

export const RoomStatusBadge: React.FC<{ status: RoomStatus }> = ({ status }) => (
  <span
    className={`inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-bold capitalize ${
      ROOM_CLASSES[status] || 'bg-slate-100 text-slate-700'
    }`}
  >
    {status}
  </span>
);
