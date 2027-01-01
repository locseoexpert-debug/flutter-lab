import { need, one, settings } from '@/lib/core'; import { logout } from '@/lib/actions'; import { Nav } from './nav';
export const dynamic = 'force-dynamic';
export default async function In({ children }: { children: React.ReactNode }) {
  const u = await need(), s = await settings(), c = await one("SELECT (SELECT COUNT(*) FROM leads WHERE stage='new') l,(SELECT COUNT(*) FROM invoices WHERE status='review') i,(SELECT COUNT(*) FROM questions WHERE answered IS NULL) q"), n = { '/leads': c!.l, '/invoices': c!.i, '/questions': c!.q };
  const end = <div className="end"><a href={s.site_url} target="_blank" rel="noopener">Open website</a><a href="/account">{u.name}</a><form action={logout}><button>Log out</button></form></div>;
  return <div className="app"><aside className="side"><a className="brand" href="/"><img src="/mark.webp" alt="" width="32" height="32" />Flutter Lab</a><Nav n={n} />{end}</aside><details className="mob"><summary>Flutter Lab<span>Menu{c!.l + c!.i > 0 ? ` (${c!.l + c!.i})` : ''}</span></summary><div className="side"><Nav n={n} />{end}</div></details><main className="main">{children}</main></div>;
}
