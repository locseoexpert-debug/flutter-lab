'use server';
import { redirect } from 'next/navigation';
import { all, checkPass, endSession, env, hashPass, ipKey, log, mail, need, one, random, run, same, settings, startSession, tooMany } from './core';
import { clean } from './html'; import { migrate, ready } from './migrate';
import { INVOICE, money, no, ORDER, STAGES, today } from './words';
const S = (f: FormData, k: string, max = 300) => String(f.get(k) ?? '').trim().slice(0, max);
const I = (f: FormData, k = 'id') => { const n = Number(f.get(k)); if (!Number.isInteger(n) || n < 1) throw new Error('Bad id'); return n; };
const cents = (s: string) => { const n = Math.round(Number(s.replace(/[,\s]/g, '')) * 100); return Number.isFinite(n) && n >= 0 && n < 1e12 ? n : NaN; };
const date = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);
const mk = (s: string) => (s === 'pk' ? 'pk' : 'global');
const ok = (p: string, t = 'Saved'): never => redirect(`${p}${p.includes('?') ? '&' : '?'}ok=${encodeURIComponent(t)}`);
const bad = (p: string, t: string): never => redirect(`${p}${p.includes('?') ? '&' : '?'}bad=${encodeURIComponent(t)}`);
const addMonths = (d: string, n: number) => { const x = new Date(d + 'T12:00Z'), day = x.getUTCDate(); x.setUTCMonth(x.getUTCMonth() + n); if (x.getUTCDate() < day) x.setUTCDate(0); return x.toISOString().slice(0, 10); };

export async function setup(f: FormData) {
  const fresh = !(await ready()); if (!fresh && (await tooMany('setup:' + (await ipKey()), 8, 900))) bad('/setup', 'Too many tries. Wait 15 minutes.');
  const code = (await env()).SETUP_CODE ?? '', pass = S(f, 'pass', 200), email = S(f, 'email').toLowerCase(), name = S(f, 'name', 80);
  if (!code || !same(code, S(f, 'code'))) bad('/setup', 'The setup code is wrong.');
  if (pass.length < 10) bad('/setup', 'Use a password with 10 or more characters.');
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) bad('/setup', 'Write your name and email.');
  await migrate();
  const r = await one("INSERT INTO staff (name,email,pass,role) SELECT ?,?,?,'owner' WHERE NOT EXISTS (SELECT 1 FROM staff) RETURNING id", name, email, await hashPass(pass));
  if (!r) redirect('/login');
  await startSession(r!.id); redirect('/settings?ok=' + encodeURIComponent('Welcome. Add your payment accounts here first.'));
}
export async function login(f: FormData) {
  const email = S(f, 'email').toLowerCase(), ip = await ipKey();
  if ((await tooMany('login:' + ip, 10, 900)) || (await tooMany('loginmail:' + email.slice(0, 120), 20, 900))) bad('/login', 'Too many tries. Wait 15 minutes.');
  const u = await one('SELECT id,pass FROM staff WHERE email=? AND active=1', email);
  const good = await checkPass(S(f, 'pass', 200), u?.pass ?? 'x:0000');
  if (!u || !good) bad('/login', 'Email or password is wrong.');
  await migrate(); await startSession(u!.id); redirect('/');
}
export async function logout() { await endSession(); redirect('/login'); }

export async function note(f: FormData) {
  const u = await need(), id = I(f), e = S(f, 'entity'), t = S(f, 'text', 2000), to = ({ lead: '/leads/', order: '/orders/', invoice: '/invoices/', customer: '/customers/', student: '/students/' } as Record<string, string>)[e];
  if (!to) throw new Error('Bad request'); if (t) await log(e, id, t, u.name); ok(to + id, 'Note added');
}
export async function leadSave(f: FormData) {
  const u = await need(), id = I(f), stage = S(f, 'stage'), back = S(f, 'back') === 'list' ? '/leads' : '/leads/' + id; if (!STAGES.some((x) => x[0] === stage)) throw new Error('Bad stage');
  const old = await one('SELECT stage,follow_up FROM leads WHERE id=?', id); if (!old) redirect('/leads');
  const follow = f.has('follow_up') ? date(S(f, 'follow_up')) : old!.follow_up;
  await run("UPDATE leads SET stage=?,follow_up=?,updated=datetime('now') WHERE id=?", stage, follow, id);
  if (old!.stage !== stage) await log('lead', id, `Moved to ${STAGES.find((x) => x[0] === stage)![1]}`, u.name);
  ok(back);
}
export async function leadAdd(f: FormData) {
  const u = await need(), m = mk(S(f, 'market')), name = S(f, 'name', 80); if (!name) bad('/leads?add=1', 'Write a name.');
  const c = await one('INSERT INTO customers (market,name,business,email,phone,place) VALUES (?,?,?,?,?,?) RETURNING id', m, name, S(f, 'business', 100), S(f, 'email', 120).toLowerCase(), S(f, 'phone', 30).replace(/[^\d+]/g, ''), S(f, 'place', 60));
  const l = await one("INSERT INTO leads (market,kind,customer_id,message,source,currency) VALUES (?,'manual',?,?,?,?) RETURNING id", m, c!.id, S(f, 'message', 1500), S(f, 'source', 100), m === 'pk' ? 'PKR' : 'USD');
  await log('lead', l!.id, 'Added by hand', u.name); ok('/leads/' + l!.id, 'Lead added');
}
/** Makes an order and its first invoice as a draft. */
export async function orderAdd(f: FormData) {
  const u = await need(), cid = I(f, 'customer_id'), c = await one('SELECT * FROM customers WHERE id=?', cid); if (!c) redirect('/orders');
  const p = await one('SELECT * FROM products WHERE market=? AND sku=?', c!.market, S(f, 'sku')), lead = Number(f.get('lead_id')) || null; if (!p) bad('/customers/' + cid, 'Choose a product.');
  const given = cents(S(f, 'total')), total = given > 0 ? given : p!.price, first = total === p!.price ? p!.deposit : Math.round(total / 2), cur = c!.market === 'pk' ? 'PKR' : 'USD', title = S(f, 'title', 160) || `${p!.name}${c!.business ? ' for ' + c!.business : ''}`;
  const o = await one("INSERT INTO orders (market,customer_id,lead_id,sku,title,total,currency,status) VALUES (?,?,?,?,?,?,?,'draft') RETURNING id", c!.market, cid, lead, p!.sku, title, total, cur);
  const part = first < total;
  const i = await one("INSERT INTO invoices (token,order_id,customer_id,market,currency,label,items,total) VALUES (?,?,?,?,?,?,?,?) RETURNING id", random(20), o!.id, cid, c!.market, cur, part ? 'Deposit' : 'Full payment', JSON.stringify([{ text: part ? title + ', deposit' : title, amount: first }]), first);
  if (/^m\d+$/.test(p!.sku)) { const st = (await one('SELECT id FROM students WHERE customer_id=? ORDER BY id LIMIT 1', cid)) ?? (await one('INSERT INTO students (customer_id,order_id,plan) VALUES (?,?,?) RETURNING id', cid, o!.id, p!.sku)); await run('UPDATE orders SET student_id=? WHERE id=?', st!.id, o!.id); }
  await log('order', o!.id, 'Order made', u.name); ok('/invoices/' + i!.id, 'Order and draft invoice made. Check it, then send it.');
}
export async function orderSave(f: FormData) {
  const u = await need(), id = I(f), st = S(f, 'status'), t = cents(S(f, 'total')); if (!ORDER.some((x) => x[0] === st)) throw new Error('Bad status');
  const o = await one('SELECT status,total,title FROM orders WHERE id=?', id); if (!o) redirect('/orders'); if (!(t > 0)) bad('/orders/' + id, 'Write the total as a number.');
  await run('UPDATE orders SET status=?,due=?,total=?,title=?,notes=? WHERE id=?', st, date(S(f, 'due')), t, S(f, 'title', 160) || o!.title, S(f, 'notes', 3000), id);
  if (o!.status !== st) await log('order', id, `Status: ${ORDER.find((x) => x[0] === st)![1]}`, u.name); ok('/orders/' + id);
}
export async function balance(f: FormData) {
  const u = await need(), id = I(f), o = await one('SELECT * FROM orders WHERE id=?', id); if (!o) redirect('/orders');
  const done = (await one("SELECT COALESCE(SUM(total),0) s FROM invoices WHERE order_id=? AND status<>'void'", id))!.s, left = o!.total - done; if (left <= 0) bad('/orders/' + id, 'This order has no money left to invoice.');
  const m = await one("SELECT method FROM invoices WHERE order_id=? ORDER BY id DESC LIMIT 1", id);
  const i = await one("INSERT INTO invoices (token,order_id,customer_id,market,currency,label,items,total,method) VALUES (?,?,?,?,?,'Balance',?,?,?) RETURNING id", random(20), id, o!.customer_id, o!.market, o!.currency, JSON.stringify([{ text: o!.title + ', balance', amount: left }]), left, m?.method ?? '');
  await log('order', id, `Balance invoice ${no(i!.id)} made`, u.name); ok('/invoices/' + i!.id, 'Draft made. Check it, then send it.');
}
export async function invoiceSave(f: FormData) {
  await need(); const id = I(f), p = '/invoices/' + id, i = await one('SELECT status FROM invoices WHERE id=?', id); if (!i) redirect('/invoices'); if (!['draft', 'sent'].includes(i!.status)) bad(p, 'This invoice can no longer be changed.');
  const items: { text: string; amount: number }[] = []; for (let n = 0; n < 6; n++) { const t = S(f, 'text' + n, 200), a = S(f, 'amount' + n); if (!t && !a) continue; const c = cents(a); if (!t || !(c > 0)) bad(p, 'Each line needs a text and an amount.'); items.push({ text: t, amount: c }); }
  if (!items.length) bad(p, 'Add one line.'); const link = S(f, 'pay_link', 500); if (link && !/^https:\/\/([a-z0-9-]+\.)*payoneer\.com\//i.test(link)) bad(p, 'The payment link must start with https:// and be on payoneer.com.');
  const method = S(f, 'method'); await run('UPDATE invoices SET items=?,total=?,method=?,pay_link=?,note=?,due=? WHERE id=?', JSON.stringify(items), items.reduce((a, x) => a + x.amount, 0), ['payoneer', 'usd_bank', 'remitly', 'sadapay', 'nayapay', 'hbl'].includes(method) ? method : '', link, S(f, 'note', 600), date(S(f, 'due')), id); ok(p);
}
export async function invoiceDo(f: FormData) {
  const u = await need(), id = I(f), what = S(f, 'do'), p = '/invoices/' + id, i = await one('SELECT i.*,c.email,c.name FROM invoices i JOIN customers c ON c.id=i.customer_id WHERE i.id=?', id); if (!i) redirect('/invoices');
  const from: Record<string, string[]> = { send: ['draft', 'sent'], paid: ['sent', 'review'], back: ['review'], void: ['draft', 'sent', 'review'] }, to: Record<string, string> = { send: 'sent', paid: 'paid', back: 'sent', void: 'void' };
  if (!from[what]?.includes(i!.status)) bad(p, `This invoice is “${INVOICE[i!.status]}”, so that is not possible.`);
  const marks = from[what].map(() => '?').join(',');
  const r = await one(`UPDATE invoices SET status=?, sent_at=CASE WHEN ?='send' THEN datetime('now') ELSE sent_at END, paid_at=CASE WHEN ?='paid' THEN datetime('now') ELSE paid_at END WHERE id=? AND status IN (${marks}) RETURNING id`, to[what], what, what, id, ...from[what]);
  if (!r) bad(p, 'Somebody else just changed this invoice. Look again.');
  await log('invoice', id, ({ send: 'Invoice sent', paid: 'Money checked, marked paid', back: 'Payment not found, sent back', void: 'Invoice cancelled' } as Record<string, string>)[what], u.name);
  const o = i!.order_id ? await one('SELECT * FROM orders WHERE id=?', i!.order_id) : null, s = await settings(), url = `${s.site_url}${i!.market === 'pk' ? '/pk' : ''}/invoice/${i!.token}/`, sum = money(i!.total, i!.currency);
  if (what === 'send') {
    if (o?.status === 'draft') await run("UPDATE orders SET status='new' WHERE id=?", o.id);
    if (o?.lead_id) await run("UPDATE leads SET stage='quoted',updated=datetime('now') WHERE id=? AND stage IN ('new','contacted')", o.lead_id);
    const sent = await mail(i!.email, `Invoice ${no(id)} from Flutter Lab, ${sum}`, i!.market === 'pk' ? `Assalam o alaikum ${i!.name},\n\nAap ka invoice ${no(id)}, ${sum}, yahan hai:\n${url}\n\nAccount ki details isi page par hain. Payment ke baad screenshot wahin upload karein.\n\nFlutter Lab` : `Hi ${i!.name},\n\nYour invoice ${no(id)} for ${sum} is ready:\n${url}\n\nThe page shows how to pay and lets you send us the receipt. Use only the payment details on that page.\n\nNuman, Flutter Lab`);
    ok(p, sent ? 'Sent by email' : 'Ready. Now send the link on WhatsApp or by email with the buttons below.');
  }
  if (what === 'paid') {
    if (o) {
      const paid = (await one("SELECT COALESCE(SUM(total),0) s FROM invoices WHERE order_id=? AND status='paid'", o.id))!.s;
      if (['draft', 'new'].includes(o.status)) await run("UPDATE orders SET status='deposit' WHERE id=?", o.id);
      if (o.lead_id) await run("UPDATE leads SET stage='won',updated=datetime('now') WHERE id=?", o.lead_id);
      const n = Number(o.sku.match(/^m(\d+)$/)?.[1]);
      if (n && paid >= o.total) {
        // Opens the portal, or adds the new time after the old time. Progress is never touched.
        const d = today(), st = await one('SELECT id,ends FROM students WHERE id=? OR order_id=? ORDER BY id LIMIT 1', o.student_id ?? 0, o.id);
        if (st) { const e = addMonths(st.ends && st.ends >= d ? st.ends : d, n); await run("UPDATE students SET status='active',blocked=0,plan=?,starts=COALESCE(starts,?),ends=? WHERE id=?", o.sku, d, e, st.id); await log('student', st.id, `Payment received, open until ${e}`, u.name); }
        await run("UPDATE orders SET status='done' WHERE id=?", o.id);
        if (st) { await mail(i!.email, `Payment received, ${no(id)}`, `Hi ${i!.name},\n\nWe received ${sum}. Your lessons are open: ${s.site_url}/student/\n\nFlutter Lab`); ok('/students/' + st.id, 'Paid. The lessons are open now.'); }
      }
    }
    await mail(i!.email, `Payment received, ${no(id)}`, i!.market === 'pk' ? `Assalam o alaikum ${i!.name},\n\n${sum} mil gaye. Shukriya.\nReceipt: ${url}\n\nFlutter Lab` : `Hi ${i!.name},\n\nWe received ${sum}. Thank you.\nYour receipt: ${url}\n\nNuman, Flutter Lab`);
    ok(p, 'Marked as paid');
  }
  ok(p);
}
export async function customerSave(f: FormData) { await need(); const id = I(f), n = S(f, 'name', 80); if (!n) bad('/customers/' + id, 'Write a name.'); await run('UPDATE customers SET name=?,business=?,email=?,phone=?,place=?,notes=? WHERE id=?', n, S(f, 'business', 100), S(f, 'email', 120).toLowerCase(), S(f, 'phone', 30).replace(/[^\d+]/g, ''), S(f, 'place', 60), S(f, 'notes', 3000), id); ok('/customers/' + id); }
async function forget(ids: number[]) { // removes uploaded receipts too
  const e = await env(); for (const id of ids) { for (const r of await all("SELECT receipt_key k FROM invoices WHERE customer_id=? AND receipt_key<>''", id)) await e.RECEIPTS.delete(r.k); for (const t of ['progress', 'questions', 'student_sessions']) await run(`DELETE FROM ${t} WHERE student_id IN (SELECT id FROM students WHERE customer_id=?)`, id); for (const t of ['students', 'invoices', 'orders', 'leads']) await run(`DELETE FROM ${t} WHERE customer_id=?`, id); await run('DELETE FROM customers WHERE id=?', id); }
}
export async function customerDelete(f: FormData) { await need('owner'); const id = I(f); if (S(f, 'sure') !== 'DELETE') bad('/customers/' + id, 'Type DELETE in the box first.'); await forget([id]); ok('/customers', 'Customer deleted'); }
export async function cleanOld() { await need('owner'); const r = await all("SELECT id FROM customers c WHERE created<datetime('now','-24 months') AND NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id) AND NOT EXISTS (SELECT 1 FROM leads l WHERE l.customer_id=c.id AND l.updated>=datetime('now','-24 months')) LIMIT 200"); await forget(r.map((x) => x.id)); ok('/settings', `${r.length} old contacts deleted`); }
export async function productSave(f: FormData) {
  await need('owner'); const id = I(f), p = cents(S(f, 'price')), d = cents(S(f, 'deposit')); if (!(p > 0) || !(d > 0) || d > p) bad('/products', 'Check the price. The first payment cannot be more than the price.');
  await run('UPDATE products SET name=?,note=?,price=?,deposit=?,active=? WHERE id=?', S(f, 'name', 80) || 'Product', S(f, 'note', 200), p, d, f.get('active') ? 1 : 0, id); ok('/products', 'Saved. The website shows the new price in about 5 minutes.');
}
export async function certificate(f: FormData) { const u = await need(), id = I(f), t = S(f, 'cert_title', 160); if (!t) bad('/students/' + id, 'Write the project name for the certificate.'); await run('UPDATE students SET cert_code=COALESCE(cert_code,?),cert_title=?,cert_date=? WHERE id=?', 'FL-' + random(4).toUpperCase(), t, today(), id); await log('student', id, 'Certificate issued', u.name); ok('/students/' + id, 'Certificate issued'); }
export async function postSave(f: FormData): Promise<{ bad: string } | void> {
  await need(); const id = Number(f.get('id')) || 0, title = S(f, 'title', 200), slug = S(f, 'slug', 100).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), m = mk(S(f, 'market')); if (!title || !slug) return { bad: 'Write a title and a web address.' };
  const v = [m, slug, title, S(f, 'seo_title', 70), S(f, 'description', 170), S(f, 'answer', 800), await clean(String(f.get('body') ?? '').slice(0, 120000)), String(f.get('faq') ?? '').slice(0, 8000), date(S(f, 'checked')), f.get('do') === 'publish' ? 'published' : f.get('do') === 'hide' ? 'draft' : S(f, 'status') === 'published' ? 'published' : 'draft'];
  if (await one('SELECT id FROM posts WHERE market=? AND slug=? AND id<>?', m, slug, id)) return { bad: 'Another guide already has this web address.' };
  const r = id ? await one("UPDATE posts SET market=?,slug=?,title=?,seo_title=?,description=?,answer=?,body=?,faq=?,checked=?,status=?,format='html',updated=datetime('now') WHERE id=? RETURNING id", ...v, id) : await one('INSERT INTO posts (market,slug,title,seo_title,description,answer,body,faq,checked,status,format) VALUES (?,?,?,?,?,?,?,?,?,?,\'html\') RETURNING id', ...v);
  if (v[9] === 'published') await tellBing(`${m === 'pk' ? '/pk' : ''}/guides/${slug}/`);
  ok('/guides/' + r!.id, v[9] === 'published' ? 'Saved. The website shows it in about 5 minutes.' : 'Saved as a draft');
}
/** Tells Bing and its partners about a new page. ChatGPT search also uses Bing results. */
async function tellBing(path: string) { const u = new URL((await settings()).site_url); if (u.hostname !== 'www.flutter-lab.com') return; const key = 'e54a1943e1cc335fcd71592983ed0397'; await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ host: u.hostname, key, keyLocation: `${u.origin}/${key}.txt`, urlList: [u.origin + path] }), signal: AbortSignal.timeout(3000) }).catch(() => {}); }
export async function postDelete(f: FormData) { await need('owner'); await run('DELETE FROM posts WHERE id=?', I(f)); ok('/guides', 'Guide deleted'); }
export async function reviewSave(f: FormData) {
  await need(); const id = Number(f.get('id')) || 0, d = S(f, 'do'); if (d === 'delete' && id) { await run('DELETE FROM reviews WHERE id=?', id); ok('/reviews', 'Review deleted'); } if (d === 'toggle' && id) { await run("UPDATE reviews SET status=CASE status WHEN 'shown' THEN 'hidden' ELSE 'shown' END WHERE id=?", id); ok('/reviews'); }
  const t = S(f, 'text', 1000), n = S(f, 'name', 80), l = S(f, 'link', 300); if (!t || !n) bad('/reviews', 'Write the review and the customer’s name.'); if (l && !l.startsWith('https://')) bad('/reviews', 'The link must start with https://');
  await run('INSERT INTO reviews (market,name,business,place,text,link) VALUES (?,?,?,?,?,?)', ['pk', 'global', 'both'].includes(S(f, 'market')) ? S(f, 'market') : 'both', n, S(f, 'business', 100), S(f, 'place', 80), t, l); ok('/reviews', 'Review added. Press “Show on website” when it is ready.');
}
const KEYS = /^(whatsapp|email|portal_grace|live_link|live_note|youtube|facebook|instagram|x|review_link|notify_email|mail_from|pk_(sadapay|nayapay|hbl)_(title|number|iban|on)|g_(payoneer_(on|email)|usd_(on|holder|bank|routing|account|type|address)|remitly_(on|name|bank|iban|phone)))$/;
export async function settingsSave(f: FormData) {
  const u = await need('owner'), D = (await env()).DB, list: any[] = []; const names = S(f, '_keys', 2000).split(',').filter((k) => KEYS.test(k));
  for (const k of names) { let v = k.endsWith('_on') ? (f.get(k) ? '1' : '0') : S(f, k, 300); if (k === 'whatsapp') v = v.replace(/\D/g, ''); if (['youtube', 'facebook', 'instagram', 'x', 'review_link', 'live_link'].includes(k) && v && !v.startsWith('https://')) bad('/settings', 'Links must start with https://'); list.push(D.prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').bind(k, v)); }
  if (list.length) await D.batch(list); if (names.some((k) => k.startsWith('pk_') || k.startsWith('g_'))) await log('settings', 1, 'Payment accounts changed', u.name); ok('/settings');
}
export async function staffAdd(f: FormData) { await need('owner'); const p = S(f, 'pass', 200), e = S(f, 'email').toLowerCase(), n = S(f, 'name', 80); if (!n || !/^\S+@\S+\.\S+$/.test(e) || p.length < 10) bad('/settings', 'Staff need a name, an email and a password with 10 or more characters.'); if (await one('SELECT id FROM staff WHERE email=?', e)) bad('/settings', 'This email already has a login.'); await run("INSERT INTO staff (name,email,pass,role) VALUES (?,?,?,'staff')", n, e, await hashPass(p)); ok('/settings', 'Staff login added'); }
export async function staffToggle(f: FormData) { const u = await need('owner'), id = I(f); if (id === u.id) bad('/settings', 'You cannot switch off your own login.'); await run('UPDATE staff SET active=1-active WHERE id=?', id); await run('DELETE FROM sessions WHERE staff_id=?', id); ok('/settings'); }
export async function passSave(f: FormData) { const u = await need(), r = await one('SELECT pass FROM staff WHERE id=?', u.id), n = S(f, 'next', 200); if (await tooMany('pass:' + u.id, 8, 900)) bad('/account', 'Too many tries. Wait 15 minutes.'); if (!(await checkPass(S(f, 'now', 200), r!.pass))) bad('/account', 'The old password is wrong.'); if (n.length < 10) bad('/account', 'Use 10 or more characters.'); await run('UPDATE staff SET pass=? WHERE id=?', await hashPass(n), u.id); await run('DELETE FROM sessions WHERE staff_id=?', u.id); await startSession(u.id); ok('/account', 'Password changed'); }
