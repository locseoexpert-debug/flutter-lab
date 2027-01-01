import type { AstroCookies } from 'astro';
import { db, E, freshSettings, token } from './db';
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
const derive = async (p: string, salt: string) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100_000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(p), 'PBKDF2', false, ['deriveBits']), 256));
export async function hashPass(p: string) { const salt = token().slice(0, 32); return `${salt}:${await derive(p, salt)}`; }
export async function checkPass(p: string, stored: string) { const [salt, h = ''] = stored.split(':'), g = await derive(p, salt || 'x'); let d = g.length ^ h.length; for (let i = 0; i < g.length; i++) d |= g.charCodeAt(i) ^ (h.charCodeAt(i) || 0); return d === 0; }
export const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
const COOKIE = '__Host-fl_student', now = () => Math.floor(Date.now() / 1000), opt = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' } as const;
export type Student = { id: number; customer_id: number; name: string; email: string; market: 'global' | 'pk'; plan: string; ends: string | null; state: 'on' | 'ended' | 'off' | 'waiting'; left: number; session: string };
/** on: can watch. ended: the paid time is over. off: switched off by the teacher. waiting: has not paid yet. */
export async function current(cookies: AstroCookies): Promise<Student | null> {
  const t = cookies.get(COOKIE)?.value; if (!t || !/^[0-9a-f]{40}$/.test(t)) return null;
  const sid = await sha(t), r: any = await db().prepare('SELECT s.id,s.customer_id,s.plan,s.ends,s.status,s.blocked,s.seen,c.name,c.email,c.market,(SELECT value FROM settings WHERE key=\'portal_grace\') grace FROM student_sessions x JOIN students s ON s.id=x.student_id JOIN customers c ON c.id=s.customer_id WHERE x.id=? AND x.expires>?').bind(sid, now()).first();
  if (!r) return null;
  const left = r.ends ? Math.round((Date.parse(r.ends) - Date.parse(today())) / 864e5) : -1, state = r.blocked ? 'off' : r.status === 'waiting' ? 'waiting' : left + Math.max(0, Math.min(14, Number(r.grace) || 0)) >= 0 ? 'on' : 'ended';
  if (!r.seen || Date.now() - Date.parse(r.seen + 'Z') > 600e3) await db().prepare("UPDATE students SET seen=strftime('%Y-%m-%dT%H:%M:%S','now') WHERE id=?").bind(r.id).run();
  return { id: r.id, customer_id: r.customer_id, name: r.name, email: r.email, market: r.market, plan: r.plan, ends: r.ends, state, left, session: sid };
}
/** A student can be logged in on two devices. A third login ends the oldest one, so one account cannot serve a whole class. */
export async function start(cookies: AstroCookies, id: number) {
  const t = token(), s = await sha(t);
  await db().batch([db().prepare('INSERT INTO student_sessions (id,student_id,expires) VALUES (?,?,?)').bind(s, id, now() + 60 * 86400), db().prepare('DELETE FROM student_sessions WHERE expires<?').bind(now()),
    db().prepare('DELETE FROM student_sessions WHERE student_id=?1 AND id NOT IN (SELECT id FROM student_sessions WHERE student_id=?1 ORDER BY rowid DESC LIMIT 2)').bind(id)]);
  cookies.set(COOKIE, t, { ...opt, maxAge: 60 * 86400 });
}
export async function end(cookies: AstroCookies) { const t = cookies.get(COOKIE)?.value; if (t) await db().prepare('DELETE FROM student_sessions WHERE id=?').bind(await sha(t)).run(); cookies.set(COOKIE, '', { ...opt, maxAge: 0 }); }
export async function mail(to: string, subject: string, text: string) {
  const s = await freshSettings(); if (!E.RESEND_API_KEY || !s.mail_from || !to) return false;
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + E.RESEND_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ from: s.mail_from, to: [to], subject, text }) }).catch(() => null); return !!r?.ok;
}
export type Lesson = { id: number; course_id: number; section: string; title: string; slug: string; youtube: string; minutes: number; free: number; seconds: number; duration: number; done: number; course: string; summary: string };
/** Every lesson this student may see, in order, with his progress. */
export const lessonsFor = async (s: Student) => (await db().prepare("SELECT l.id,l.course_id,l.section,l.title,l.slug,l.minutes,l.free,l.summary,CASE WHEN l.youtube='' THEN '' ELSE 'y' END youtube,c.title course,COALESCE(p.seconds,0) seconds,COALESCE(p.duration,0) duration,COALESCE(p.done,0) done,p.updated FROM lessons l JOIN courses c ON c.id=l.course_id LEFT JOIN progress p ON p.lesson_id=l.id AND p.student_id=? WHERE c.status='published' AND l.status='published' AND c.market IN (?,'both') ORDER BY c.sort,c.id,l.sort,l.id").bind(s.id, s.market).all()).results as (Lesson & { updated: string | null })[];
export function nextUp(list: (Lesson & { updated: string | null })[]) {
  const seen = list.filter((l) => l.updated).sort((a, b) => (a.updated! < b.updated! ? 1 : -1))[0];
  if (!seen) return list[0] ?? null; if (!seen.done) return seen;
  const i = list.indexOf(seen); return list.slice(i + 1).find((l) => !l.done) ?? list.find((l) => !l.done) ?? null;
}
export const clock = (n: number) => { const h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s = String(Math.floor(n % 60)).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
/** Public outline for the course pages. */
export const outline = async (m: string) => (await db().prepare("SELECT l.title,l.slug,l.section,l.minutes,l.free,c.title course,c.id cid,c.summary FROM lessons l JOIN courses c ON c.id=l.course_id WHERE c.status='published' AND l.status='published' AND c.market IN (?,'both') ORDER BY c.sort,c.id,l.sort,l.id").bind(m).all()).results as any[];
export const nextSunday = () => { const d = new Date(); d.setUTCHours(15, 0, 0, 0); while (d.getUTCDay() !== 0 || d.getTime() + 2 * 3600e3 < Date.now()) d.setUTCDate(d.getUTCDate() + 1); return d.toISOString(); };
export const freeLesson = async (m: string, slug: string) => (await db().prepare("SELECT l.*,c.title course,c.market m FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.slug=? AND l.free=1 AND l.status='published' AND c.status='published' AND c.market IN (?,'both')").bind(slug, m).first()) as any;
