import { INVOICE, label, LEADTONE, ORDER, time } from './words';
import { note } from './actions'; import { Go } from './client'; import { all } from './core';
export type SP = { searchParams: Promise<Record<string, string | undefined>> }; export type IDP = SP & { params: Promise<{ id: string }> };
export const Toast = ({ q }: { q: Record<string, string | undefined> }) => <>{q.ok && <div className="toast" role="status">{q.ok}</div>}{q.bad && <div className="toast bad" role="alert">{q.bad}</div>}{q.no && <div className="toast bad" role="alert">Only the owner can do this.</div>}</>;
export const Inv = ({ s }: { s: string }) => <span className={'tag ' + (s === 'paid' ? 'good' : s === 'review' ? 'hot' : '')}>{INVOICE[s]}</span>;
export const Ord = ({ s }: { s: string }) => <span className={'tag ' + (s === 'done' ? 'good' : s === 'draft' ? 'hot' : '')}>{label(ORDER, s)}</span>;
export const Stage = ({ s, t }: { s: string; t: string }) => <span className={'tag ' + (LEADTONE[s] ?? '')}>{t}</span>;
export const F = ({ l, hint, ...p }: { l: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) => <label>{l}<input {...p} />{hint && <small>{hint}</small>}</label>;
export const Tabs = ({ at, base, items }: { at: string; base: string; items: (readonly [string, string])[] }) => <nav className="tabs" aria-label="Filter">{items.map(([k, t]) => <a key={k} href={k ? `${base}${base.includes('?') ? '&' : '?'}f=${k}` : base} aria-current={at === k ? 'true' : undefined}>{t}</a>)}</nav>;
export async function Log({ entity, id }: { entity: string; id: number }) {
  const r = await all('SELECT text,by,created FROM events WHERE entity=? AND entity_id=? ORDER BY id DESC LIMIT 40', entity, id);
  return <section className="card"><h2>Notes and history</h2><form action={note} className="form" style={{ marginBottom: 20 }}><input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={id} /><textarea name="text" aria-label="New note" placeholder="What did you agree on the call?" required /><Go className="btn line">Add note</Go></form><ul className="log">{r.map((x, i) => <li key={i}>{x.text}<small>{x.by}, {time(x.created)}</small></li>)}</ul></section>;
}
import { today } from './words';
export const Access = ({ s }: { s: any }) => { const o = s.blocked ? ['hot', 'Switched off'] : s.status === 'waiting' ? ['', 'Not paid yet'] : !s.ends || s.ends < today() ? ['hot', 'Time is over'] : ['good', 'Open']; return <span className={'tag ' + o[0]}>{o[1]}</span>; };
