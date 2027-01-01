-- Flutter Lab database. The website and the dashboard share it. Money is stored in the smallest unit (cents, paisa).
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL DEFAULT '');
CREATE TABLE products (
  id INTEGER PRIMARY KEY, market TEXT NOT NULL CHECK (market IN ('global','pk')), sku TEXT NOT NULL, name TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '', price INTEGER NOT NULL, deposit INTEGER NOT NULL, starting INTEGER NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'once', active INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0, UNIQUE (market, sku));
CREATE TABLE customers (
  id INTEGER PRIMARY KEY, market TEXT NOT NULL, name TEXT NOT NULL, business TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '', place TEXT NOT NULL DEFAULT '', notes TEXT NOT NULL DEFAULT '', created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX customers_email ON customers (email);
CREATE INDEX customers_phone ON customers (phone);
CREATE TABLE leads (
  id INTEGER PRIMARY KEY, market TEXT NOT NULL, kind TEXT NOT NULL, customer_id INTEGER NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  stage TEXT NOT NULL DEFAULT 'new', trade TEXT NOT NULL DEFAULT '', message TEXT NOT NULL DEFAULT '', details TEXT NOT NULL DEFAULT '{}',
  pay_method TEXT NOT NULL DEFAULT '', page TEXT NOT NULL DEFAULT '', source TEXT NOT NULL DEFAULT '', value INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'USD', follow_up TEXT, created TEXT NOT NULL DEFAULT (datetime('now')), updated TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX leads_stage ON leads (stage, created);
CREATE INDEX leads_customer ON leads (customer_id);
CREATE TABLE orders (
  id INTEGER PRIMARY KEY, market TEXT NOT NULL, customer_id INTEGER NOT NULL REFERENCES customers (id) ON DELETE CASCADE, lead_id INTEGER,
  sku TEXT NOT NULL, title TEXT NOT NULL, total INTEGER NOT NULL, currency TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', due TEXT,
  notes TEXT NOT NULL DEFAULT '', created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX orders_customer ON orders (customer_id);
CREATE INDEX orders_status ON orders (status, created);
CREATE TABLE invoices (
  id INTEGER PRIMARY KEY, token TEXT NOT NULL UNIQUE, order_id INTEGER REFERENCES orders (id) ON DELETE CASCADE, customer_id INTEGER NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  market TEXT NOT NULL, currency TEXT NOT NULL, label TEXT NOT NULL DEFAULT '', items TEXT NOT NULL DEFAULT '[]', total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','review','paid','void')), method TEXT NOT NULL DEFAULT '', pay_link TEXT NOT NULL DEFAULT '',
  note TEXT NOT NULL DEFAULT '', due TEXT, ref TEXT NOT NULL DEFAULT '', receipt_key TEXT NOT NULL DEFAULT '', created TEXT NOT NULL DEFAULT (datetime('now')),
  sent_at TEXT, paid_at TEXT);
CREATE INDEX invoices_order ON invoices (order_id);
CREATE INDEX invoices_customer ON invoices (customer_id);
CREATE INDEX invoices_status ON invoices (status, created);
CREATE TABLE events (id INTEGER PRIMARY KEY, entity TEXT NOT NULL, entity_id INTEGER NOT NULL, text TEXT NOT NULL, by TEXT NOT NULL DEFAULT '', created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX events_entity ON events (entity, entity_id);
CREATE TABLE students (
  id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers (id) ON DELETE CASCADE, order_id INTEGER, plan TEXT NOT NULL, github TEXT NOT NULL DEFAULT '',
  starts TEXT, ends TEXT, status TEXT NOT NULL DEFAULT 'waiting', cert_code TEXT UNIQUE, cert_title TEXT NOT NULL DEFAULT '', cert_date TEXT, created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE posts (
  id INTEGER PRIMARY KEY, market TEXT NOT NULL, slug TEXT NOT NULL, title TEXT NOT NULL, seo_title TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '',
  answer TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', faq TEXT NOT NULL DEFAULT '', checked TEXT, status TEXT NOT NULL DEFAULT 'draft',
  created TEXT NOT NULL DEFAULT (datetime('now')), updated TEXT NOT NULL DEFAULT (datetime('now')), UNIQUE (market, slug));
CREATE TABLE reviews (
  id INTEGER PRIMARY KEY, market TEXT NOT NULL DEFAULT 'both', name TEXT NOT NULL, business TEXT NOT NULL DEFAULT '', place TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL, link TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'hidden', created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, pass TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'staff', active INTEGER NOT NULL DEFAULT 1, created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE sessions (id TEXT PRIMARY KEY, staff_id INTEGER NOT NULL REFERENCES staff (id) ON DELETE CASCADE, expires INTEGER NOT NULL);
CREATE TABLE limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, reset INTEGER NOT NULL);
