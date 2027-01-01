import type { APIRoute } from 'astro';
import { db, E, hashIp, notify, tooMany } from '../../lib/db';
const to = (u: string) => new Response(null, { status: 303, headers: { location: u } });
const kind = (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 ? ['jpg', 'image/jpeg'] : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e ? ['png', 'image/png'] : b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45 ? ['webp', 'image/webp'] : b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 ? ['pdf', 'application/pdf'] : null;
export const POST: APIRoute = async ({ request }) => {
  if (Number(request.headers.get('content-length') ?? 0) > 6_500_000) return new Response('This file is too large. Use one under 5 MB.', { status: 413 });
  let fd: FormData; try { fd = await request.formData(); } catch { return new Response('Bad request', { status: 400 }); }
  const t = String(fd.get('token') ?? ''), inv: any = /^[0-9a-f]{40}$/.test(t) ? await db().prepare('SELECT id,market,status,total FROM invoices WHERE token=?').bind(t).first() : null;
  if (!inv) return new Response('Invoice not found', { status: 404 });
  const back = `${inv.market === 'pk' ? '/pk' : ''}/invoice/${t}/`;
  if (!['sent', 'review'].includes(inv.status)) return to(back);
  if (await tooMany('receipt:' + (await hashIp(request)), 10, 3600)) return to(back + '?err=busy');
  const ref = String(fd.get('ref') ?? '').trim().slice(0, 80), m = String(fd.get('method') ?? ''), method = ['payoneer', 'usd_bank', 'remitly', 'sadapay', 'nayapay', 'hbl'].includes(m) ? m : '', file = fd.get('file');
  let key = '';
  if (file instanceof File && file.size) {
    if (file.size > 5_000_000) return to(back + '?err=size');
    const b = new Uint8Array(await file.arrayBuffer()), k = kind(b);
    if (!k) return to(back + '?err=type');
    key = `receipts/${inv.id}/${crypto.randomUUID()}.${k[0]}`;
    await E.RECEIPTS.put(key, b, { httpMetadata: { contentType: k[1] } });
  }
  if (!key && !ref) return to(back + '?err=empty');
  await db().batch([
    db().prepare("UPDATE invoices SET status='review', ref=CASE WHEN ?2='' THEN ref ELSE ?2 END, receipt_key=CASE WHEN ?3='' THEN receipt_key ELSE ?3 END, method=CASE WHEN ?4='' THEN method ELSE ?4 END WHERE id=?1 AND status IN ('sent','review')").bind(inv.id, ref, key, method),
    db().prepare("INSERT INTO events (entity,entity_id,text,by) VALUES ('invoice',?,?,'Customer')").bind(inv.id, `Payment proof sent${ref ? ', reference ' + ref : ''}${key ? ', with a file' : ''}`),
  ]);
  await notify(`Payment proof for FL-${1000 + inv.id}`, `Open the dashboard and check the money in your account before you mark it paid. Reference: ${ref || 'none'}`);
  return to(back + '?sent=1');
};
