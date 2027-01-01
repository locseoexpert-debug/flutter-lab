'use client';
import { usePathname } from 'next/navigation';
export function Nav({ n }: { n: Record<string, number> }) {
  const p = usePathname(), L: [string, string][] = [['/', 'Home'], ['/orders', 'Orders'], ['/leads', 'Leads'], ['/customers', 'Customers'], ['/invoices', 'Invoices'], ['/products', 'Products and prices'], ['/students', 'Students'], ['/courses', 'Courses'], ['/questions', 'Questions'], ['/guides', 'Guides'], ['/reviews', 'Reviews'], ['/settings', 'Settings']];
  return <>{L.map(([h, t]) => <a key={h} href={h} aria-current={(h === '/' ? p === '/' : p.startsWith(h) || (h === '/courses' && p.startsWith('/lessons'))) ? 'page' : undefined}>{t}{n[h] > 0 && <i>{n[h]}</i>}</a>)}</>;
}
