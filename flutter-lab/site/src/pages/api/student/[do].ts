import type { APIRoute } from 'astro';
import { db, freshSettings, hashIp, notify, prices, token, tooMany, currency } from '../../../lib/db';
import { checkPass, current, end, hashPass, mail, sha, start } from '../../../lib/student';
const to = (u: string) => new Response(null, { status: 303, headers: { location: u } });
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export const POST: APIRoute = async ({ request, cookies, params }) => {
  const what = params.do, D = db();
  if (what === 'progress') {
    const s = await current(cookies); if (!s) return json({ lock: 'login' }, 401); if (s.state !== 'on') return json({ lock: s.state === 'off' ? 'off' : 'renew' }, 403);
    const b: any = await request.json().catch(() => null), id = Number(b?.lesson), sec = Math.floor(Number(b?.seconds)), dur = Math.floor(Number(b?.duration));
    if (!Number.isInteger(id) || !(sec >= 0 && sec < 1e5) || !(dur >= 0 && dur < 1e5)) return json({ error: 'bad' }, 400);
    const done = b.done === true || (dur > 30 && sec >= dur * 0.92) ? 1 : 0, undo = b.done === false ? 1 : 0;
    const r = await D.prepare("INSERT INTO progress (student_id,lesson_id,seconds,duration,done) SELECT ?1,l.id,?3,?4,?5 FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.id=?2 AND l.status='published' AND c.status='published' AND c.market IN (?7,'both') ON CONFLICT (student_id,lesson_id) DO UPDATE SET seconds=CASE WHEN ?4=0 THEN seconds ELSE excluded.seconds END, duration=CASE WHEN ?4=0 THEN duration ELSE excluded.duration END, done=CASE WHEN ?6=1 THEN 0 ELSE MAX(done,excluded.done) END, updated=datetime('now') RETURNING done").bind(s.id, id, sec, dur, done, undo, s.market).first();
    return r ? json({ done: r.done }) : json({ error: 'no lesson' }, 404);
  }
  const f = await request.formData().catch(() => null); if (!f) return new Response('Bad request', { status: 400 });
  const g = (k: string, n = 200) => String(f.get(k) ?? '').trim().slice(0, n), ip = await hashIp(request);
  if (what === 'login') {
    const email = g('email', 120).toLowerCase(), pass = g('pass');
    if ((await tooMany('slog:' + ip, 12, 900)) || (await tooMany('slogm:' + email, 20, 900))) return to('/student/login/?err=busy');
    const r = (await D.prepare("SELECT s.id,s.pass FROM students s JOIN customers c ON c.id=s.customer_id WHERE c.email=? AND s.pass<>'' ORDER BY s.id DESC LIMIT 3").bind(email).all()).results as any[];
    if (!r.length) await checkPass(pass, 'x:0'); for (const x of r) if (await checkPass(pass, x.pass)) { await start(cookies, x.id); return to('/student/'); }
    return to('/student/login/?err=wrong');
  }
  if (what === 'forgot') {
    const email = g('email', 120).toLowerCase(); if (await tooMany('sfor:' + ip, 5, 3600)) return to('/student/forgot/?err=busy');
    const r: any = email ? await D.prepare('SELECT s.id,c.name FROM students s JOIN customers c ON c.id=s.customer_id WHERE c.email=? ORDER BY s.id DESC LIMIT 1').bind(email).first() : null, cfg = await freshSettings();
    if (r && !(await tooMany('sforid:' + r.id, 3, 3600))) { const t = token(); await D.prepare('UPDATE students SET invite=?,invite_expires=? WHERE id=?').bind(await sha(t), Math.floor(Date.now() / 1000) + 3600, r.id).run(); await mail(email, 'Your Flutter Lab login link', `Hi ${r.name},\n\nChoose a new password here. The link works for one hour:\n${cfg.site_url}/student/join/${t}/\n\nIf you did not ask for this, do nothing.\n\nFlutter Lab`); }
    return to('/student/forgot/?sent=1');
  }
  if (what === 'join') {
    const t = g('token', 60), p = g('pass'); if (await tooMany('sjoin:' + ip, 15, 900)) return to(`/student/join/x/`); if (!/^[0-9a-f]{40}$/.test(t)) return to('/student/login/');
    if (p.length < 8) return to(`/student/join/${t}/?err=short`); if (p !== g('again')) return to(`/student/join/${t}/?err=same`);
    const r: any = await D.prepare("UPDATE students SET pass=?,invite='',invite_expires=0 WHERE invite=? AND invite_expires>? RETURNING id").bind(await hashPass(p), await sha(t), Math.floor(Date.now() / 1000)).first(); if (!r) return to(`/student/join/${t}/`);
    await D.prepare('DELETE FROM student_sessions WHERE student_id=?').bind(r.id).run(); await start(cookies, r.id); return to('/student/');
  }
  if (what === 'logout') { await end(cookies); return to('/student/login/'); }
  const s = await current(cookies); if (!s) return to('/student/login/');
  if (what === 'password') {
    const r: any = await D.prepare('SELECT pass FROM students WHERE id=?').bind(s.id).first(), n = g('next'); if (await tooMany('spass:' + s.id, 8, 900)) return to('/student/account/?err=busy');
    if (!(await checkPass(g('now'), r.pass))) return to('/student/account/?err=wrong'); if (n.length < 8) return to('/student/account/?err=short');
    await D.prepare('UPDATE students SET pass=? WHERE id=?').bind(await hashPass(n), s.id).run(); await D.prepare('DELETE FROM student_sessions WHERE student_id=? AND id<>?').bind(s.id, s.session).run(); return to('/student/account/?ok=1');
  }
  if (what === 'renew') {
    if (s.state === 'off') return to('/student/renew/'); const P = await prices(s.market), p = P.by[g('plan', 5)], cur = currency(s.market), base = s.market === 'pk' ? '/pk' : ''; if (!p || !p.active || !/^m\d+$/.test(p.sku)) return to('/student/renew/?err=1');
    const open: any = await D.prepare("SELECT i.token FROM invoices i JOIN orders o ON o.id=i.order_id WHERE o.student_id=? AND o.sku=? AND i.status IN ('sent','review') AND i.total=? ORDER BY i.id DESC LIMIT 1").bind(s.id, p.sku, p.price).first(); if (open) return to(`${base}/invoice/${open.token}/`);
    if (await tooMany('srenew:' + s.id, 6, 3600)) return to('/student/renew/?err=1');
    const o: any = await D.prepare("INSERT INTO orders (market,customer_id,sku,title,total,currency,status,student_id) VALUES (?,?,?,?,?,?,'new',?) RETURNING id").bind(s.market, s.customer_id, p.sku, p.name + ', renewal', p.price, cur, s.id).first(), t = token();
    await D.prepare("INSERT INTO invoices (token,order_id,customer_id,market,currency,label,items,total,status,sent_at) VALUES (?,?,?,?,?,'Renewal',?,?,'sent',?)").bind(t, o.id, s.customer_id, s.market, cur, JSON.stringify([{ text: p.name + ', renewal', amount: p.price }]), p.price, new Date().toISOString()).run();
    await notify(`${s.name} wants to renew`, `${p.name}. The invoice is open. You get another message when the payment proof arrives.`); return to(`${base}/invoice/${t}/`);
  }
  if (what === 'question') {
    if (s.state !== 'on') return to('/student/renew/'); const id = Number(g('lesson', 10)), text = g('text', 2000), l: any = await D.prepare("SELECT l.id FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.id=? AND l.status='published' AND c.status='published' AND c.market IN (?,'both')").bind(id, s.market).first(); if (!l) return to('/student/');
    if (text && !(await tooMany('sq:' + s.id, 20, 86400))) { await D.prepare('INSERT INTO questions (student_id,lesson_id,text) VALUES (?,?,?)').bind(s.id, id, text).run(); await notify(`Question from ${s.name}`, text); } return to(`/student/lesson/${id}/?asked=1#ask`);
  }
  return new Response('Not found', { status: 404 });
};
