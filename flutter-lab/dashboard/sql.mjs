// Puts the database files inside the dashboard, so the first login can fill an empty database.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const d = new URL('../db/migrations/', import.meta.url);
writeFileSync(new URL('./lib/migrations.json', import.meta.url), JSON.stringify(readdirSync(d).filter((f) => f.endsWith('.sql')).sort().map((name) => ({ name, sql: readFileSync(new URL(name, d), 'utf8') }))));
