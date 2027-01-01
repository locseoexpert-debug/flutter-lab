'use client';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
export function Go({ children, className = 'btn', ask, ...p }: React.ButtonHTMLAttributes<HTMLButtonElement> & { ask?: string }) { const { pending } = useFormStatus(); return <button {...p} className={className} disabled={pending || p.disabled} onClick={(e) => { if (ask && !confirm(ask)) e.preventDefault(); }}>{children}</button>; }
export function Auto({ children, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) { return <select {...p} onChange={(e) => e.currentTarget.form!.requestSubmit()}>{children}</select>; }
export function Copy({ text, children }: { text: string; children: React.ReactNode }) { const [d, set] = useState(false); return <button type="button" className="btn line" onClick={async () => { await navigator.clipboard.writeText(text); set(true); setTimeout(() => set(false), 1800); }}>{d ? 'Copied' : children}</button>; }
