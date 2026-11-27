import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !serviceKey) {
    return res.status(503).json({
      ok: false,
      status: 'misconfigured',
      message: 'Supabase environment variables are not configured'
    });
  }

  try {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    const { error } = await supabase.from('app_settings').select('setting_key').limit(1);
    if (error) {
      return res.status(500).json({ ok: false, status: 'db_error', error: error.message });
    }

    return res.status(200).json({
      ok: true,
      status: 'healthy',
      service: 'koscare-api',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return res.status(500).json({ ok: false, status: 'error', error: message });
  }
}
