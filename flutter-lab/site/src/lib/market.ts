import { globalTrades, pkTrades } from './trades';
export type Market = 'global' | 'pk';
/** The same subject on both sites. Used for hreflang, the country switch and the first-visit redirect. */
export const tradePairs: Record<string, string> = {
  'restaurant-ordering-app': 'restaurant-food-delivery-app', 'salon-barber-booking-app': 'salon-beauty-booking-app', 'home-services-app': 'home-services-handyman-app',
  'gym-studio-app': 'gym-fitness-club-app', 'clinic-appointment-app': 'clinic-doctor-appointment-app', 'boutique-shop-app': 'clothing-fashion-ecommerce-app',
  'grocery-delivery-app': 'grocery-karyana-mart-app', 'bakery-cafe-app': 'bakery-sweets-cake-order-app', 'real-estate-app': 'real-estate-property-app',
  'tutoring-school-app': 'school-academy-management-app', 'car-rental-app': 'car-rental-booking-app', 'wholesale-ordering-app': 'wholesale-b2b-distribution-app',
};
const same = ['/', '/business-app/', '/pricing/', '/how-it-works/', '/work/', '/about/', '/learn-flutter/', '/learn-flutter/join/', '/guides/', '/free-screens/', '/website-check/', '/refunds/', '/terms/', '/privacy/', '/track/'];
const toPk = new Map<string, string>(same.map((p) => [p, '/pk' + p]));
toPk.set('/start/', '/pk/order/');
for (const [g, p] of Object.entries(tradePairs)) toPk.set(`/business-app/${g}/`, `/pk/business-app/${p}/`);
const toGlobal = new Map([...toPk].map(([g, p]) => [p, g]));
export const pairOf = (path: string, m: Market) => (m === 'pk' ? toGlobal : toPk).get(path) ?? null;
export const marketOf = (path: string): Market => (path === '/pk' || path.startsWith('/pk/') ? 'pk' : 'global');
export const allPairs = [...toPk];

export const cities = ['lahore', 'karachi', 'islamabad', 'rawalpindi', 'faisalabad', 'multan', 'peshawar', 'sialkot'];
export const cityKey = (s: string) => (s === 'karachi' ? 'karachi-central' : s);
export const citySlug = (k: string) => (k === 'karachi-central' ? 'karachi' : k);
export const countries: Record<string, [slug: string, name: string, the: string]> = {
  US: ['united-states', 'United States', 'the United States'], GB: ['united-kingdom', 'United Kingdom', 'the United Kingdom'], AE: ['uae', 'UAE', 'the UAE'], SA: ['saudi-arabia', 'Saudi Arabia', 'Saudi Arabia'],
  QA: ['qatar', 'Qatar', 'Qatar'], KW: ['kuwait', 'Kuwait', 'Kuwait'], BH: ['bahrain', 'Bahrain', 'Bahrain'], OM: ['oman', 'Oman', 'Oman'], CA: ['canada', 'Canada', 'Canada'], AU: ['australia', 'Australia', 'Australia'],
  IE: ['ireland', 'Ireland', 'Ireland'], NZ: ['new-zealand', 'New Zealand', 'New Zealand'], SG: ['singapore', 'Singapore', 'Singapore'], MY: ['malaysia', 'Malaysia', 'Malaysia'], ZA: ['south-africa', 'South Africa', 'South Africa'],
  NG: ['nigeria', 'Nigeria', 'Nigeria'], KE: ['kenya', 'Kenya', 'Kenya'], DE: ['germany', 'Germany', 'Germany'],
};

/** Old WordPress addresses. Returns the new address, or null. */
export function oldAddress(p: string): string | null {
  const exact: Record<string, string> = {
    '/industries/': '/business-app/', '/business-process/': '/how-it-works/', '/live-apps/': '/work/', '/color-world-kids-coloring-app/': '/work/', '/kestrelshield-cybersecurity-wordpress-theme/': '/work/',
    '/flutter-pakistan/': '/pk/', '/hire-mobile-app-developer-pakistan/': '/pk/business-app/', '/institutes/': '/pk/learn-flutter/compare/', '/cities/': '/pk/app-development/', '/offers/': '/business-app/',
    '/refund/': '/refunds/', '/pay/': '/pk/track/', '/track-payment/': '/track/', '/mobile-app-development-cost-pakistan/': '/pk/guides/mobile-app-development-cost-pakistan/',
    '/flutter-course-fees-lahore/': '/pk/guides/flutter-course-fees-lahore/', '/flutter-clean-architecture-guide/': '/learn-flutter/', '/contact/': '/start/', '/blog/': '/guides/', '/sitemap_index.xml': '/sitemap.xml',
  };
  if (exact[p]) return exact[p];
  let m;
  if ((m = p.match(/^\/business-app\/([a-z0-9-]+)\/$/)) && pkTrades[m[1]] && !globalTrades[m[1]]) return `/pk/business-app/${m[1]}/`;
  if ((m = p.match(/^\/city\/(business-app|learn-flutter)-([a-z-]+)\/$/))) { const c = citySlug(m[2]); return cities.includes(c) ? (m[1] === 'business-app' ? `/pk/app-development/${c}/` : `/pk/learn-flutter/city/${c}/`) : '/pk/app-development/'; }
  if ((m = p.match(/^\/learn-flutter\/([a-z0-9-]+)\/$/)) && m[1] !== 'join') return `/pk/learn-flutter/${m[1]}/`;
  if ((m = p.match(/^\/([a-z]{2})\/business-app\//)) && countries[m[1].toUpperCase()]) return `/app-development/${countries[m[1].toUpperCase()][0]}/`;
  if (p.startsWith('/live-app/')) return '/work/';
  if (/^\/(offer|offer-category|category|tag|for|sample-)/.test(p)) return '/business-app/';
  if (/^\/(flutterflow|dart-|firebase-|react-native-|visual-studio|flutter-development)/.test(p)) return '/learn-flutter/';
  if (/^\/[a-z0-9_-]+-sitemap\d*\.xml$|^\/country-pages\.xml$/.test(p)) return '/sitemap.xml';
  return null;
}
