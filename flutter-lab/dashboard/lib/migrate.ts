import 'server-only';
import { env } from './core'; import files from './migrations.json';
/** Cuts a file into statements. Semicolons inside text and comments do not count. */
function cut(sql: string) { const out: string[] = []; let s = '', q = false; for (let i = 0; i < sql.length; i++) { const c = sql[i]; if (!q && c === '-' && sql[i + 1] === '-') { while (i < sql.length && sql[i] !== '\n') i++; continue; } if (c === "'") q = !q; if (c === ';' && !q) { if (s.trim()) out.push(s.trim()); s = ''; } else s += c; } if (s.trim()) out.push(s.trim()); return out; }
/** Runs the database files that are still missing, each one completely or not at all. Uses the same list as Wrangler. */
export async function migrate() {
  const D = (await env()).DB; await D.prepare('CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP NOT NULL)').run();
  const done = new Set((await D.prepare('SELECT name FROM d1_migrations').all()).results.map((r: any) => r.name)); let n = 0;
  for (const f of files) { if (done.has(f.name)) continue; await D.batch([...cut(f.sql).map((x) => D.prepare(x)), D.prepare('INSERT INTO d1_migrations (name) VALUES (?)').bind(f.name)]); n++; }
  return n;
}
/** false on a new, empty database. */
export const ready = async () => !!(await (await env()).DB.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='staff'").first());
