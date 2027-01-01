import type { APIRoute } from 'astro';
import { forms } from '../../lib/forms';
import { globalTrades, pkTrades } from '../../lib/trades';
import { db, E, hashIp, notify, prices, token, tooMany, currency } from '../../lib/db';
import type { Market } from '../../lib/market';
const to = (u: string) => new Response(null, { status: 303, headers: { location: u } });
export const POST: APIRoute = async ({ request }) => {
  let fd: FormData; try { fd = await request.formData(); } catch { return new Response('Bad request', { status: 400 }); }
  const g = (k: string, max = 200) => String(fd.get(k) ?? '').replace(/\u0000/g, '').trim().slice(0, max);
  const market = (g('_market') === 'pk' ? 'pk' : 'global') as Market, form = g('_form'), def = Object.hasOwn(forms[market], form) ? forms[market][form] : null;
  if (!def) return new Response('Bad request', { status: 400 });
  const pk = market === 'pk', base = pk ? '/pk' : '', asked = g('_page'), page = /^\/(?![/\\])[a-z0-9/-]*$/i.test(asked) ? asked : base + '/';
  if (g('company_site')) return to(`${base}/thanks/`);
  if (await tooMany('form:' + (await hashIp(request)), 8, 600)) return to(page + '?err=busy');
  if (E.TURNSTILE_SECRET) {
    const r: any = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: new URLSearchParams({ secret: E.TURNSTILE_SECRET, response: g('cf-turnstile-response', 3000) }) }).then((x) => x.json()).catch(() => ({}));
    if (!r.success) return to(page + '?err=check');
  }
  const v: Record<string, string> = {};
  for (const s of def.steps) for (const f of s.fields) {
    const x = g(f.n, f.max ?? 200);
    if (f.req && !x) return to(page + '?err=1');
    if (x && f.opts && !f.opts.some((o) => o[0] === x)) return to(page + '?err=1');
    if (x && f.t === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x)) return to(page + '?err=1');
    if (x && f.t === 'tel' && x.replace(/\D/g, '').length < 8) return to(page + '?err=1');
    if (x && f.n === 'trade' && x !== 'other' && !Object.hasOwn(pk ? pkTrades : globalTrades, x)) return to(page + '?err=1');
    v[f.n] = x;
  }
  const email = (v.email ?? '').toLowerCase(), phone = (v.phone ?? '').replace(/[^\d+]/g, ''), D = db(), P = await prices(market), cur = currency(market);
  // An existing customer is matched by email or phone. His saved details are never shown back: the invoice uses what was typed now.
  let c: any = email ? await D.prepare('SELECT id FROM customers WHERE market=? AND email=? LIMIT 1').bind(market, email).first() : null;
  if (!c && phone) c = await D.prepare('SELECT id FROM customers WHERE market=? AND phone=? LIMIT 1').bind(market, phone).first();
  if (c) await D.prepare("UPDATE customers SET business=CASE WHEN business='' THEN ?2 ELSE business END, email=CASE WHEN email='' THEN ?3 ELSE email END, phone=CASE WHEN phone='' THEN ?4 ELSE phone END WHERE id=?1").bind(c.id, v.business ?? '', email, phone).run();
  else c = await D.prepare('INSERT INTO customers (market,name,business,email,phone,place) VALUES (?,?,?,?,?,?) RETURNING id').bind(market, v.name, v.business ?? '', email, phone, v.place ?? '').first();
  const product = P.by[v.need], details = JSON.stringify(Object.fromEntries(Object.entries(v).filter(([k, x]) => x && ['need', 'link', 'github', 'invoice_to'].includes(k))));
  const lead: any = await D.prepare('INSERT INTO leads (market,kind,customer_id,trade,message,details,pay_method,page,source,value,currency) VALUES (?,?,?,?,?,?,?,?,?,?,?) RETURNING id')
    .bind(market, def.kind, c.id, v.trade ?? '', v.message ?? '', details, v.pay ?? '', page, g('_source', 120), product?.price ?? 0, cur).first();
  await D.prepare("INSERT INTO events (entity,entity_id,text,by) VALUES ('lead',?,?,'Website')").bind(lead.id, `Form sent from ${page}`).run();
  let dest = `${base}/thanks/?for=${def.kind}`;
  // A fixed-price choice also makes the order and its first invoice. "sent" can be paid now, "draft" waits for you to check the scope.
  if (product && !product.starting && product.active) {
    const now = def.creates === 'order', who = v.business || v.name, title = `${product.name}${v.business ? ' for ' + v.business : ''}`;
    const o: any = await D.prepare('INSERT INTO orders (market,customer_id,lead_id,sku,title,total,currency,status) VALUES (?,?,?,?,?,?,?,?) RETURNING id').bind(market, c.id, lead.id, product.sku, title, product.price, cur, now ? 'new' : 'draft').first();
    const t = token(), part = product.deposit < product.price, items = JSON.stringify([{ text: part ? `${title}, deposit` : title, amount: product.deposit }]);
    await D.prepare('INSERT INTO invoices (token,order_id,customer_id,market,currency,label,items,total,status,method,sent_at,note,bill) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)')
      .bind(t, o.id, c.id, market, cur, part ? 'Deposit' : 'Full payment', items, product.deposit, now ? 'sent' : 'draft', v.pay === 'later' ? '' : v.pay ?? '', now ? new Date().toISOString() : null, '', JSON.stringify({ to: v.invoice_to || v.business || v.name, name: v.name, place: v.place ?? '' })).run();
    if (def.kind === 'mentorship') {
      // Somebody who was a student before keeps the same login and the same progress.
      const st: any = (await D.prepare('SELECT id FROM students WHERE customer_id=? ORDER BY id LIMIT 1').bind(c.id).first()) ?? (await D.prepare('INSERT INTO students (customer_id,order_id,plan,github) VALUES (?,?,?,?) RETURNING id').bind(c.id, o.id, product.sku, v.github ?? '').first());
      await D.prepare('UPDATE orders SET student_id=? WHERE id=?').bind(st.id, o.id).run();
    }
    if (now) dest = `${base}/invoice/${t}/`;
    void who;
  }
  await notify(`New ${def.kind}: ${v.business || v.name} (${pk ? 'Pakistan' : 'Worldwide'})`, Object.entries(v).filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`).join('\n'));
  return to(dest);
};
