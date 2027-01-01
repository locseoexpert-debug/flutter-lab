import { env } from 'cloudflare:workers';
import type { Market } from './market';
type Env = { DB: any; RECEIPTS: any; ASSETS: any; RESEND_API_KEY?: string; TURNSTILE_SECRET?: string; TURNSTILE_SITE_KEY?: string };
export const E = env as unknown as Env;
export const db = () => E.DB;
export type Product = { sku: string; name: string; note: string; price: number; deposit: number; starting: number; unit: string; active: number };
const memo = new Map<string, { at: number; v: any }>();
async function keep<T>(key: string, get: () => Promise<T>): Promise<T> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.v;
  const v = await get(); memo.set(key, { at: Date.now(), v }); return v;
}
export const money = (n: number, cur: string) => {
  const v = n / 100, s = v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  return cur === 'PKR' ? `PKR ${s}` : `$${s}`;
};
export const currency = (m: Market) => (m === 'pk' ? 'PKR' : 'USD');
export const settings = () => keep('settings', async () => Object.fromEntries((await db().prepare('SELECT key,value FROM settings').all()).results.map((r: any) => [r.key, r.value])) as Record<string, string>);
export const freshSettings = async () => Object.fromEntries((await db().prepare('SELECT key,value FROM settings').all()).results.map((r: any) => [r.key, r.value])) as Record<string, string>;
export async function prices(m: Market) {
  const list = await keep('p' + m, async () => (await db().prepare('SELECT sku,name,note,price,deposit,starting,unit,active FROM products WHERE market=? ORDER BY sort').bind(m).all()).results as Product[]);
  const by = Object.fromEntries(list.map((p) => [p.sku, p])) as Record<string, Product>, c = currency(m), f = (n: number) => money(n, c);
  const app = by.app, tok: Record<string, string> = {
    app: f(app.price), deposit: f(app.deposit), balance: f(app.price - app.deposit), mentorship: f(by.m1?.price ?? 0), rescue: f(by.rescue?.price ?? 0), custom: f(by.custom?.price ?? 0), care: by.care ? f(by.care.price) : '',
  };
  return { list: list.filter((p) => p.active), by, f, tok, c, fill: (s: string) => s.replace(/\{(\w+)\}/g, (x, k) => tok[k] ?? x) };
}
export const posts = (m: Market) => keep('posts' + m, async () => (await db().prepare("SELECT slug,title,description,answer,checked,updated FROM posts WHERE market=? AND status='published' ORDER BY created DESC,id DESC").bind(m).all()).results as any[]);
export const post = async (m: Market, slug: string) => await db().prepare("SELECT * FROM posts WHERE market=? AND slug=? AND status='published'").bind(m, slug).first() as any;
export const reviews = (m: Market) => keep('rev' + m, async () => (await db().prepare("SELECT name,business,place,text,link FROM reviews WHERE status='shown' AND market IN (?,'both') ORDER BY id DESC LIMIT 6").bind(m).all()).results as any[]);
/** "First line is the question" blocks, separated by an empty line. */
export const faqOf = (s: string) => s.trim().split(/\n\s*\n/).map((b) => { const [q, ...a] = b.trim().split('\n'); return [q, a.join(' ')] as [string, string]; }).filter((x) => x[0] && x[1]);
export const token = () => [...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, '0')).join('');
export async function tooMany(key: string, max: number, seconds: number) {
  const now = Math.floor(Date.now() / 1000);
  const r: any = await db().prepare('INSERT INTO limits (key,count,reset) VALUES (?1,1,?2) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN reset<?3 THEN 1 ELSE count+1 END, reset=CASE WHEN reset<?3 THEN ?2 ELSE reset END RETURNING count').bind(key, now + seconds, now).first();
  return r.count > max;
}
export async function hashIp(req: Request) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('fl:' + (req.headers.get('cf-connecting-ip') ?? 'local')));
  return [...new Uint8Array(b)].slice(0, 10).map((x) => x.toString(16).padStart(2, '0')).join('');
}
export async function notify(subject: string, text: string) {
  const s = await freshSettings();
  if (!E.RESEND_API_KEY || !s.notify_email || !s.mail_from) return;
  await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: 'Bearer ' + E.RESEND_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify({ from: s.mail_from, to: [s.notify_email], subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 150), text }) }).catch(() => {});
}
