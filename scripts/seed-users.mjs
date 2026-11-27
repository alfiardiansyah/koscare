import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';

// Load .env.local or .env if present (without external dotenv dependency)
for (const envFile of ['.env.local', '.env']) {
  const fullPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(fullPath)) {
    const lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Error: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in environment or .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false }
});

const SEED_USERS = [
  {
    nama_lengkap: 'Ibu Vania Raissa',
    email: 'vaniaraissa0@gmail.com',
    password: process.env.SEED_ADMIN_PASSWORD || 'KosCareAdmin#2026',
    nomor_telepon: '081234567890',
    role: 'pengelola',
    nomor_kamar: null,
    keahlian: null
  },
  {
    nama_lengkap: 'Nola Putri Utami',
    email: 'nola@koscare.id',
    password: process.env.SEED_USER_PASSWORD || 'KosCareUser#2026',
    nomor_telepon: '082198765432',
    role: 'penghuni',
    nomor_kamar: '204',
    keahlian: null
  },
  {
    nama_lengkap: 'Dimas Arya Pratama',
    email: 'dimas@koscare.id',
    password: process.env.SEED_USER_PASSWORD || 'KosCareUser#2026',
    nomor_telepon: '081345678912',
    role: 'penghuni',
    nomor_kamar: '102',
    keahlian: null
  },
  {
    nama_lengkap: 'Siti Rahmawati',
    email: 'siti@koscare.id',
    password: process.env.SEED_USER_PASSWORD || 'KosCareUser#2026',
    nomor_telepon: '085678912345',
    role: 'penghuni',
    nomor_kamar: '301',
    keahlian: null
  },
  {
    nama_lengkap: 'Pak Joko Siswanto',
    email: 'joko@koscare.id',
    password: process.env.SEED_TEKNISI_PASSWORD || 'KosCareTeknisi#2026',
    nomor_telepon: '087812345678',
    role: 'teknisi',
    nomor_kamar: null,
    keahlian: 'Listrik, AC & Elektronika'
  },
  {
    nama_lengkap: 'Pak Agus Santoso',
    email: 'agus@koscare.id',
    password: process.env.SEED_TEKNISI_PASSWORD || 'KosCareTeknisi#2026',
    nomor_telepon: '089612345678',
    role: 'teknisi',
    nomor_kamar: null,
    keahlian: 'Plumbing, Sanitasi & Bangunan'
  }
];

async function findUserByEmail(email) {
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
    if (found) return found;
    if (data.users.length < 200) return null;
    page += 1;
  }
}

async function main() {
  console.log('Seeding KosCare Auth users & public.profiles...');

  for (const u of SEED_USERS) {
    let authUser = await findUserByEmail(u.email);

    if (!authUser) {
      const { data, error } = await supabase.auth.admin.createUser({
        email: u.email,
        password: u.password,
        email_confirm: true,
        user_metadata: {
          nama_lengkap: u.nama_lengkap,
          nomor_telepon: u.nomor_telepon,
          nomor_kamar: u.nomor_kamar
        }
      });
      if (error) {
        console.error(`Failed creating auth user ${u.email}:`, error.message);
        continue;
      }
      authUser = data.user;
      console.log(`+ Created auth user: ${u.email} (${u.role})`);
    } else {
      console.log(`= Auth user already exists: ${u.email}`);
    }

    const { error: profErr } = await supabase.from('profiles').upsert(
      {
        id: authUser.id,
        nama_lengkap: u.nama_lengkap,
        email: u.email,
        nomor_telepon: u.nomor_telepon,
        role: u.role,
        nomor_kamar: u.nomor_kamar,
        keahlian: u.keahlian,
        status_aktif: true,
        must_change_password: false
      },
      { onConflict: 'id' }
    );

    if (profErr) {
      console.error(`Failed upserting profile for ${u.email}:`, profErr.message);
      continue;
    }

    if (u.role === 'penghuni' && u.nomor_kamar) {
      await supabase
        .from('rooms')
        .update({ penghuni_id: authUser.id, status: 'terisi' })
        .eq('nomor_kamar', u.nomor_kamar);
    }
  }

  console.log('Seed completed.');
}

main().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});
