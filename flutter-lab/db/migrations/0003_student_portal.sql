-- Student portal: courses, lessons, progress, questions, student login. Keeps everything that is already in the database.
ALTER TABLE students ADD COLUMN pass TEXT NOT NULL DEFAULT '';
ALTER TABLE students ADD COLUMN invite TEXT NOT NULL DEFAULT '';
ALTER TABLE students ADD COLUMN invite_expires INTEGER NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN blocked INTEGER NOT NULL DEFAULT 0;
ALTER TABLE students ADD COLUMN seen TEXT;
ALTER TABLE orders ADD COLUMN student_id INTEGER;
ALTER TABLE invoices ADD COLUMN bill TEXT NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN format TEXT NOT NULL DEFAULT 'md';
CREATE INDEX students_customer ON students (customer_id);
CREATE INDEX students_invite ON students (invite);
CREATE TABLE courses (
  id INTEGER PRIMARY KEY, market TEXT NOT NULL DEFAULT 'both', title TEXT NOT NULL, summary TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'draft',
  sort INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE lessons (
  id INTEGER PRIMARY KEY, course_id INTEGER NOT NULL REFERENCES courses (id) ON DELETE CASCADE, section TEXT NOT NULL DEFAULT '', title TEXT NOT NULL, slug TEXT NOT NULL UNIQUE,
  youtube TEXT NOT NULL DEFAULT '', minutes INTEGER NOT NULL DEFAULT 0, summary TEXT NOT NULL DEFAULT '', body TEXT NOT NULL DEFAULT '', free INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft', sort INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL DEFAULT (datetime('now')), updated TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX lessons_course ON lessons (course_id, sort);
CREATE TABLE progress (
  student_id INTEGER NOT NULL REFERENCES students (id) ON DELETE CASCADE, lesson_id INTEGER NOT NULL REFERENCES lessons (id) ON DELETE CASCADE,
  seconds INTEGER NOT NULL DEFAULT 0, duration INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0, updated TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (student_id, lesson_id));
CREATE TABLE questions (
  id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES students (id) ON DELETE CASCADE, lesson_id INTEGER REFERENCES lessons (id) ON DELETE SET NULL,
  text TEXT NOT NULL, answer TEXT NOT NULL DEFAULT '', answered TEXT, created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX questions_open ON questions (answered, id);
CREATE INDEX questions_student ON questions (student_id, lesson_id);
CREATE TABLE student_sessions (id TEXT PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES students (id) ON DELETE CASCADE, expires INTEGER NOT NULL, created TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX student_sessions_student ON student_sessions (student_id);
INSERT OR IGNORE INTO settings (key,value) VALUES ('portal_grace','0'),('live_link',''),('live_note','Bring a link to your code and one question.');
