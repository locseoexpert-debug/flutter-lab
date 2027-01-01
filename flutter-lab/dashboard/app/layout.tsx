import './globals.css';
export const metadata = { title: 'Flutter Lab dashboard', robots: { index: false }, icons: { icon: '/favicon.png' } };
export const viewport = { width: 'device-width', initialScale: 1 };
export default function Root({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
