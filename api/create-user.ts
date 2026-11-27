import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(503).json({ error: 'Server Supabase configuration is missing' });
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  // Verify caller identity and confirm pengelola role
  const {
    data: { user: caller },
    error: callerErr
  } = await adminClient.auth.getUser(token);

  if (callerErr || !caller) {
    return res.status(401).json({ error: 'Invalid or expired access token' });
  }

  const { data: callerProfile, error: profileErr } = await adminClient
    .from('profiles')
    .select('role, status_aktif')
    .eq('id', caller.id)
    .single();

  if (profileErr || !callerProfile || callerProfile.role !== 'pengelola' || !callerProfile.status_aktif) {
    return res.status(403).json({ error: 'Forbidden: Only active pengelola can create accounts' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const nama_lengkap = String(body.nama_lengkap || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  const nomor_telepon = String(body.nomor_telepon || '').trim();
  const keahlian = String(body.keahlian || '').trim();
  const role = body.role === 'penghuni' ? 'penghuni' : 'teknisi';
  const nomor_kamar = body.nomor_kamar ? String(body.nomor_kamar).trim() : null;
  const password = String(body.password || 'password123');

  if (!nama_lengkap || !email || !nomor_telepon) {
    return res.status(400).json({ error: 'Nama lengkap, email, dan nomor telepon wajib diisi.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });
  }

  const { data: created, error: createErr } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: {
      nama_lengkap,
      nomor_telepon,
      nomor_kamar
    }
  });

  if (createErr || !created.user) {
    return res.status(400).json({ error: createErr?.message || 'Gagal membuat akun pengguna.' });
  }

  const { error: upsertErr } = await adminClient.from('profiles').upsert(
    {
      id: created.user.id,
      nama_lengkap,
      email,
      nomor_telepon,
      role,
      nomor_kamar: role === 'penghuni' ? nomor_kamar : null,
      keahlian: role === 'teknisi' ? keahlian : null,
      status_aktif: true,
      must_change_password: true
    },
    { onConflict: 'id' }
  );

  if (upsertErr) {
    return res.status(500).json({ error: upsertErr.message });
  }

  if (role === 'penghuni' && nomor_kamar) {
    await adminClient
      .from('rooms')
      .update({ penghuni_id: created.user.id, status: 'terisi' })
      .eq('nomor_kamar', nomor_kamar);
  }

  return res.status(201).json({
    id: created.user.id,
    email,
    nama_lengkap,
    role
  });
}
