import type { APIRoute } from 'astro';
import { current } from '../../../lib/student';
export const GET: APIRoute = async ({ cookies }) => { const s = await current(cookies); return new Response(JSON.stringify(!s ? { lock: 'login' } : s.state === 'on' ? { ok: 1 } : { lock: s.state === 'off' ? 'off' : 'renew' }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } }); };
