import { env, me } from '@/lib/core';
const kind = (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 ? ['jpg', 'image/jpeg'] : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e ? ['png', 'image/png'] : b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 ? ['webp', 'image/webp'] : b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 ? ['gif', 'image/gif'] : null;
export async function POST(r: Request) {
  const o = r.headers.get('origin'); if (!o || new URL(o).host !== r.headers.get('host')) return Response.json({ error: 'Not allowed' }, { status: 403 }); if (!(await me())) return Response.json({ error: 'You are logged out. Log in in another tab, then try again.' }, { status: 401 });
  if (Number(r.headers.get('content-length') ?? 0) > 4_500_000) return Response.json({ error: 'Use a picture under 4 MB.' }, { status: 413 });
  const f = (await r.formData().catch(() => null))?.get('file'); if (!(f instanceof File) || !f.size || f.size > 4_000_000) return Response.json({ error: 'Use a picture under 4 MB.' }, { status: 400 });
  const b = new Uint8Array(await f.arrayBuffer()), k = kind(b); if (!k) return Response.json({ error: 'Use a JPG, PNG, WebP or GIF picture.' }, { status: 400 }); const n = `${crypto.randomUUID()}.${k[0]}`; await (await env()).RECEIPTS.put('media/' + n, b, { httpMetadata: { contentType: k[1] } }); return Response.json({ url: '/media/' + n });
}
