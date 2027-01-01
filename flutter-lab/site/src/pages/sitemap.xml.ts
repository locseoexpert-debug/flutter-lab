import { allPairs, cities, countries, pairOf, marketOf } from '../lib/market';
import { globalTrades, pkTrades } from '../lib/trades';
import { posts } from '../lib/db';
import { outline } from '../lib/student';
import courses from '../data/pk-courses.json';
export const GET = async () => {
  const o = 'https://www.flutter-lab.com', all = new Set<string>();
  for (const [g, p] of allPairs) { all.add(g); all.add(p); }
  for (const k of Object.keys(globalTrades)) all.add(`/business-app/${k}/`);
  for (const k of Object.keys(pkTrades)) all.add(`/pk/business-app/${k}/`);
  all.add('/app-development/'); for (const c of Object.values(countries)) all.add(`/app-development/${c[0]}/`);
  all.add('/pk/app-development/'); for (const c of cities) { all.add(`/pk/app-development/${c}/`); all.add(`/pk/learn-flutter/city/${c}/`); }
  all.add('/pk/learn-flutter/compare/'); for (const k of Object.keys(courses)) if (k !== 'month') all.add(`/pk/learn-flutter/${k}/`);
  all.add('/verify-certificate/');
  const mod = new Map<string, string>();
  for (const m of ['global', 'pk'] as const) for (const g of await posts(m)) { const u = `${m === 'pk' ? '/pk' : ''}/guides/${g.slug}/`; all.add(u); mod.set(u, g.updated.slice(0, 10)); }
  for (const m of ['global', 'pk'] as const) for (const l of await outline(m)) if (l.free) all.add(`${m === 'pk' ? '/pk' : ''}/learn-flutter/free/${l.slug}/`);
  const x = [...all].sort().map((u) => { const q = pairOf(u, marketOf(u)), pk = marketOf(u) === 'pk'; const alt = q ? `<xhtml:link rel="alternate" hreflang="en-pk" href="${o}${pk ? u : q}"/><xhtml:link rel="alternate" hreflang="en" href="${o}${pk ? q : u}"/><xhtml:link rel="alternate" hreflang="x-default" href="${o}${pk ? q : u}"/>` : ''; return `<url><loc>${o}${u}</loc>${mod.has(u) ? `<lastmod>${mod.get(u)}</lastmod>` : ''}${alt}</url>`; });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${x.join('')}</urlset>`, { headers: { 'content-type': 'application/xml' } });
};
