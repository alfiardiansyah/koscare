import React, { useEffect, useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { resolvePhotoUrl } from '../lib/supabase';
import { Modal } from './Modal';

export const PhotoPreview: React.FC<{ path: string | null; alt: string; label?: string }> = ({
  path,
  alt,
  label
}) => {
  const [url, setUrl] = useState<string | null>(null);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    let active = true;
    resolvePhotoUrl(path).then((resolved) => {
      if (active) setUrl(resolved);
    });
    return () => {
      active = false;
    };
  }, [path]);

  if (!path || !url) return null;

  return (
    <div className="mt-3">
      {label && <span className="mb-1.5 block text-xs font-medium text-[#6b6684]">{label}</span>}
      <button
        type="button"
        onClick={() => setZoomOpen(true)}
        className="group relative inline-block overflow-hidden rounded-xl border border-[#e9e5f5] bg-slate-50"
        aria-label={`Perbesar ${alt}`}
      >
        <img
          src={url}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="max-h-60 w-auto object-cover"
        />
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-lg bg-slate-900/75 px-2.5 py-1 text-xs font-semibold text-white">
          <ZoomIn className="h-3.5 w-3.5" /> Perbesar
        </span>
      </button>

      <Modal open={zoomOpen} title={alt} onClose={() => setZoomOpen(false)}>
        <img src={url} alt={alt} className="max-h-[75dvh] w-full rounded-xl object-contain" />
      </Modal>
    </div>
  );
};
