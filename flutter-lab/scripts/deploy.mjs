// Puts the whole project on Cloudflare. Safe to run again: it keeps your database and only adds what is missing.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), site = join(root, 'site'), dash = join(root, 'dashboard'), win = process.platform === 'win32';
const DB = 'flutter-lab-d1', BUCKET = 'flutter-lab-receipts-r2';
const say = (t) => console.log('\n==> ' + t), stop = (t) => { console.error('\nSTOPPED: ' + t); process.exit(1); };
const run = (cwd, args, o = {}) => spawnSync(args[0], args.slice(1), { cwd, shell: win, encoding: 'utf8', stdio: o.show ? 'inherit' : o.input ? ['pipe', 'pipe', 'pipe'] : ['inherit', 'pipe', 'pipe'], input: o.input, env: { ...process.env, WRANGLER_SEND_METRICS: 'false', NEXT_TELEMETRY_DISABLED: '1', ASTRO_TELEMETRY_DISABLED: '1' } });
const W = (cwd, ...a) => ['npx', 'wrangler', ...a];
const must = (r, t) => { if (r.status !== 0) { console.error(r.stdout ?? '', r.stderr ?? ''); stop(t); } return r; };

say('Installing packages');
for (const d of [site, dash]) must(run(d, ['npm', 'ci', '--no-audit', '--no-fund'], { show: true }), 'The packages could not be installed. Check your internet and run this again.');
if (!process.env.CLOUDFLARE_API_TOKEN) { say('Logging in to Cloudflare. Your browser opens.'); const who = run(site, W(site, 'whoami')); if (who.status !== 0 || /not authenticated/i.test(who.stdout + who.stderr)) must(run(site, W(site, 'login'), { show: true }), 'The Cloudflare login did not finish.'); }

say('Checking the database');
const find = () => { const r = must(run(site, W(site, 'd1', 'list', '--json')), 'Cloudflare did not list your databases. Does the token have the D1 edit permission?'); const t = r.stdout; return JSON.parse(t.slice(t.indexOf('['), t.lastIndexOf(']') + 1)).find((x) => x.name === DB)?.uuid; };
let id = find();
if (!id) { must(run(site, W(site, 'd1', 'create', DB)), 'The database could not be made.'); id = find(); }
if (!/^[0-9a-f-]{36}$/.test(id ?? '')) stop('The database id was not found.');
for (const d of [site, dash]) { const f = join(d, 'wrangler.jsonc'); writeFileSync(f, readFileSync(f, 'utf8').replace(/"database_id": "[^"]*"/, `"database_id": "${id}"`)); }

say('Checking the storage for receipts');
const b = run(site, W(site, 'r2', 'bucket', 'create', BUCKET));
if (b.status !== 0 && !/already (exists|own)|10004/i.test(b.stdout + b.stderr)) { console.error(b.stdout, b.stderr); stop('The receipt storage could not be made. Open Cloudflare, choose R2 and switch it on once, then run this again.'); }

say('Updating the database tables');
must(run(site, W(site, 'd1', 'migrations', 'apply', DB, '--remote'), { show: true }), 'The tables could not be made.');

say('Publishing the website'); must(run(site, ['npm', 'run', 'deploy'], { show: true }), 'The website was not published.');
say('Publishing the dashboard'); must(run(dash, ['npm', 'run', 'deploy'], { show: true }), 'The dashboard was not published.');

const has = /SETUP_CODE/.test(run(dash, W(dash, 'secret', 'list')).stdout), given = process.env.SETUP_CODE?.trim();
if (given || !has) { const code = given || randomBytes(6).toString('hex'); must(run(dash, W(dash, 'secret', 'put', 'SETUP_CODE'), { input: code + '\n' }), 'The setup code could not be saved.'); console.log(given ? '\nThe setup code is the SETUP_CODE you chose.' : `\nYour setup code for the first login: ${code}`); }
console.log('\nDone. Open the dashboard address shown above and make your login. Then follow README.md from step 4.');
