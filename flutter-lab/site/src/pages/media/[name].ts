import type { APIRoute } from 'astro';
import { E } from '../../lib/db';
// Pictures uploaded in the editor. Receipts live in the same storage under another name and are never served here.
export const GET: APIRoute = async ({ params }) => { const n = params.name ?? ''; if (!/^[0-9a-f-]{36}\.(webp|png|jpg|gif)$/.test(n)) return new Response('Not found', { status: 404 }); const o = await E.RECEIPTS.get('media/' + n); if (!o) return new Response('Not found', { status: 404 }); return new Response(o.body, { headers: { 'content-type': o.httpMetadata?.contentType ?? 'image/webp', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } }); };
