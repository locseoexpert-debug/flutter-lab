import 'server-only';
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
type Env = { DB: any; RECEIPTS: any; SETUP_CODE?: string; RESEND_API_KEY?: string };
export const env = async () => (await getCloudflareContext({ async: true })).env as unknown as Env;
export const all = async <T = any>(sql: string, ...v: unknown[]): Promise<T[]> => (await (await env()).DB.prepare(sql).bind(...v).all()).results;
export const one = async <T = any>(sql: string, ...v: unknown[]): Promise<T | null> => await (await env()).DB.prepare(sql).bind(...v).first();
export const run = async (sql: string, ...v: unknown[]) => await (await env()).DB.prepare(sql).bind(...v).run();
export const log = (entity: string, id: number, text: string, by: string) => run('INSERT INTO events (entity,entity_id,text,by) VALUES (?,?,?,?)', entity, id, text, by);
export const settings = cache(async () => Object.fromEntries((await all('SELECT key,value FROM settings')).map((r) => [r.key, r.value])) as Record<string, string>);

const hex = (b: ArrayBuffer | Uint8Array) => [...new Uint8Array(b as ArrayBuffer)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
export const random = (n = 20) => hex(crypto.getRandomValues(new Uint8Array(n)));
const derive = async (pass: string, salt: string) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100_000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']), 256));
export async function hashPass(pass: string) { const salt = random(16); return `${salt}:${await derive(pass, salt)}`; }
export const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export async function checkPass(pass: string, stored: string) { const [salt, h] = stored.split(':'); return same(await derive(pass, salt), h ?? ''); }

const COOKIE = '__Host-fl';
export async function startSession(staffId: number) {
  const t = random(32), expires = Math.floor(Date.now() / 1000) + 14 * 86400;
  await run('INSERT INTO sessions (id,staff_id,expires) VALUES (?,?,?)', await sha(t), staffId, expires);
  await run('DELETE FROM sessions WHERE expires<?', Math.floor(Date.now() / 1000));
  (await cookies()).set(COOKIE, t, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', expires: new Date(expires * 1000) });
}
export async function endSession() { const c = await cookies(), t = c.get(COOKIE)?.value; if (t) await run('DELETE FROM sessions WHERE id=?', await sha(t)); c.set(COOKIE, '', { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 0 }); }
export type Me = { id: number; name: string; email: string; role: string };
export const me = cache(async (): Promise<Me | null> => {
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  return one<Me>('SELECT s.id,s.name,s.email,s.role FROM sessions x JOIN staff s ON s.id=x.staff_id WHERE x.id=? AND x.expires>? AND s.active=1', await sha(t), Math.floor(Date.now() / 1000)).catch(() => null);
});
/** Every page and every action calls this first. */
export async function need(role?: 'owner'): Promise<Me> { const u = await me(); if (!u) redirect('/login'); if (role && u.role !== role) redirect('/?no=1'); return u; }
export async function tooMany(key: string, max: number, seconds: number) {
  const now = Math.floor(Date.now() / 1000);
  const r = await one('INSERT INTO limits (key,count,reset) VALUES (?1,1,?2) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN reset<?3 THEN 1 ELSE count+1 END, reset=CASE WHEN reset<?3 THEN ?2 ELSE reset END RETURNING count', key, now + seconds, now);
  return r!.count > max;
}
export const ipKey = async () => (await sha('fl:' + ((await headers()).get('cf-connecting-ip') ?? 'local'))).slice(0, 20);
export async function mail(to: string, subject: string, text: string) {
  const e = await env(), s = await settings(); if (!e.RESEND_API_KEY || !s.mail_from || !to) return false;
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + e.RESEND_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ from: s.mail_from, to: [to], reply_to: s.email, subject: subject.replace(/[\r\n]+/g, ' '), text }) }).catch(() => null);
  return !!r?.ok;
}
