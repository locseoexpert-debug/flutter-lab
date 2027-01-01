import { defineMiddleware } from 'astro:middleware';
import { marketOf, oldAddress, pairOf } from './lib/market';
declare const __BUILD__: string;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|lighthouse|pagespeed|inspectiontool|gpt|claude|perplexity/i;
const go = (to: string, code: number, extra: Record<string, string> = {}) => new Response(null, { status: code, headers: { location: to, ...extra } });
const secure = (h: Headers) => {
  h.set('x-content-type-options', 'nosniff'); h.set('referrer-policy', 'strict-origin-when-cross-origin'); h.set('x-frame-options', 'DENY');
  h.set('strict-transport-security', 'max-age=31536000'); h.set('permissions-policy', 'camera=(), microphone=(), geolocation=()');
  h.set('content-security-policy', "default-src 'self'; img-src 'self' data: https://i.ytimg.com; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com https://www.youtube.com; frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com https://www.youtube.com; form-action 'self'; base-uri 'none'; frame-ancestors 'none'; object-src 'none'");
};
export const onRequest = defineMiddleware(async (ctx, next) => {
  const { request, url } = ctx, path = url.pathname, page = (request.method === 'GET' || request.method === 'HEAD') && !path.startsWith('/_') && !path.startsWith('/api/') && !path.startsWith('/media/');
  if (!page) { const r = await next(); const o = new Response(r.body, r); secure(o.headers); return o; }
  if (url.hostname === 'flutter-lab.com') { url.hostname = 'www.flutter-lab.com'; return go(url.href, 301); }
  const isFile = /\.[a-z0-9]{2,5}$/i.test(path), slashed = isFile || path.endsWith('/') ? path : path + '/';
  const old = oldAddress(slashed);
  if (old) return go(old + url.search, 301);
  if (slashed !== path) return go(slashed.replace(/^\/+/, '/') + url.search, 301);

  // The market switch in the header. It remembers the choice, so nobody is moved against their will.
  const sw = path.match(/^\/market\/(pk|global)\/$/);
  if (sw) {
    const to = url.searchParams.get('to') ?? '', ok = /^\/(?![/\\])[a-z0-9/-]*$/i.test(to) && !to.startsWith('/market');
    return go(ok ? to : sw[1] === 'pk' ? '/pk/' : '/', 302, { 'set-cookie': `fl_market=${sw[1]}; Path=/; Max-Age=31536000; SameSite=Lax; Secure`, 'cache-control': 'no-store' });
  }
  const market = marketOf(path), country = (request.headers.get('cf-ipcountry') ?? (request as any).cf?.country ?? '').toUpperCase();
  const chosen = ctx.cookies.get('fl_market')?.value, pair = pairOf(path, market);
  // First visit from Pakistan goes to the Pakistan site. Search engines and people who already chose are never moved.
  if (country === 'PK' && market === 'global' && pair && !chosen && !BOT.test(request.headers.get('user-agent') ?? '')) return go(pair + url.search, 302, { 'cache-control': 'private, no-store' });

  const personal = /^\/(pk\/)?(invoice|pay|track|thanks|verify-certificate|student)\//.test(path) || url.search !== '';
  const cache = !personal && !import.meta.env.DEV ? (globalThis as any).caches?.default : null, key = cache && new Request(url.origin + path + '?v=' + __BUILD__);
  let res: Response | undefined = cache ? await cache.match(key) : undefined;
  if (!res) {
    const r = await next(); res = new Response(r.body, r); secure(res.headers);
    res.headers.set('cache-control', personal ? 'private, no-store' : 'public, max-age=0, s-maxage=300');
    if (cache && res.status === 200 && request.method === 'GET') { const copy = res.clone(); await cache.put(key, copy).catch(() => {}); }
  }
  const out = new Response(res.body, res);
  if (!personal) out.headers.set('cache-control', 'public, max-age=0, must-revalidate');
  if (country) out.headers.append('set-cookie', `fl_country=${country.replace(/[^A-Z0-9]/g, '')}; Path=/; Max-Age=86400; SameSite=Lax; Secure`);
  return out;
});
