-- MUGISHA TITO ePortfolio — Database Schema
-- Idempotent: safe to run multiple times.

-- ---------- Admins & sessions ----------
CREATE TABLE IF NOT EXISTS admins (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  is_super      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_sessions (
  id          SERIAL PRIMARY KEY,
  admin_id    INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token       TEXT NOT NULL UNIQUE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_token ON admin_sessions(token);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin ON admin_sessions(admin_id);

-- ---------- Login rate limiting ----------
CREATE TABLE IF NOT EXISTS login_attempts (
  id         SERIAL PRIMARY KEY,
  identifier TEXT NOT NULL,
  success    BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_login_attempts_identifier ON login_attempts(identifier, created_at);

-- ---------- Profile (single row, id = 1) ----------
CREATE TABLE IF NOT EXISTS profiles (
  id                INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name         TEXT NOT NULL DEFAULT 'MUGISHA Tito',
  headline          TEXT,
  photo_url         TEXT,
  bio               TEXT,
  personal_intro    TEXT,
  background        TEXT,
  hometown          TEXT,
  location          TEXT,
  email             TEXT,
  whatsapp          TEXT,
  values            JSONB NOT NULL DEFAULT '[]'::jsonb,
  philosophy        TEXT,
  future_ambitions  TEXT,
  interests         JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- Skills / Languages / Interests ----------
CREATE TABLE IF NOT EXISTS skills (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  category    TEXT NOT NULL,          -- 'skill' | 'language' | 'interest'
  level       TEXT,                   -- e.g. 'Advanced', 'Fluent' (no percentages)
  description TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

-- ---------- Hero / Homepage settings (single row, id = 1) ----------
CREATE TABLE IF NOT EXISTS hero_settings (
  id                     INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  headline               TEXT NOT NULL DEFAULT 'Driven by Purpose. Defined by Action.',
  supporting_text        TEXT,
  background_image_url   TEXT,
  background_video_url   TEXT,
  profile_photo_url      TEXT,
  cta_buttons            JSONB NOT NULL DEFAULT '[]'::jsonb,
  featured_project_ids   JSONB NOT NULL DEFAULT '[]'::jsonb,
  featured_achievement_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights             JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------- Education ----------
CREATE TABLE IF NOT EXISTS education (
  id                  SERIAL PRIMARY KEY,
  institution         TEXT NOT NULL,
  location            TEXT,
  qualification       TEXT,
  subject_combination TEXT,
  start_date          DATE,
  end_date            DATE,
  description         TEXT,
  photo_url           TEXT,
  status              TEXT NOT NULL DEFAULT 'current', -- current | completed | expected
  sort_order          INTEGER NOT NULL DEFAULT 0
);

-- ---------- Experiences (leadership, volunteering, etc.) ----------
CREATE TABLE IF NOT EXISTS experiences (
  id               SERIAL PRIMARY KEY,
  organization     TEXT NOT NULL,
  position         TEXT NOT NULL,
  location         TEXT,
  start_date       DATE,
  end_date         DATE,
  is_current       BOOLEAN NOT NULL DEFAULT FALSE,
  description      TEXT,
  responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  achievements     JSONB NOT NULL DEFAULT '[]'::jsonb,
  images           JSONB NOT NULL DEFAULT '[]'::jsonb,
  videos           JSONB NOT NULL DEFAULT '[]'::jsonb,
  featured         BOOLEAN NOT NULL DEFAULT FALSE,
  membership_before INTEGER,
  membership_after  INTEGER,
  sort_order        INTEGER NOT NULL DEFAULT 0
);

-- ---------- Projects ----------
CREATE TABLE IF NOT EXISTS projects (
  id                SERIAL PRIMARY KEY,
  title             TEXT NOT NULL,
  slug              TEXT NOT NULL UNIQUE,
  short_description TEXT,
  full_description  TEXT,
  category          TEXT NOT NULL DEFAULT 'Personal',
  cover_image_url   TEXT,
  objectives        JSONB NOT NULL DEFAULT '[]'::jsonb,
  activities        JSONB NOT NULL DEFAULT '[]'::jsonb,
  outcomes          JSONB NOT NULL DEFAULT '[]'::jsonb,
  start_date        DATE,
  end_date          DATE,
  team_members      JSONB NOT NULL DEFAULT '[]'::jsonb,
  external_links    JSONB NOT NULL DEFAULT '[]'::jsonb,
  documents         JSONB NOT NULL DEFAULT '[]'::jsonb,
  status            TEXT NOT NULL DEFAULT 'draft', -- draft | published | archived
  featured          BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order        INTEGER NOT NULL DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);

-- ---------- Media collections ----------
CREATE TABLE IF NOT EXISTS media_collections (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  type        TEXT NOT NULL DEFAULT 'photo', -- photo | video | activity
  sort_order  INTEGER NOT NULL DEFAULT 0
);

-- ---------- Media files ----------
CREATE TABLE IF NOT EXISTS media (
  id            SERIAL PRIMARY KEY,
  type          TEXT NOT NULL, -- image | video | document
  url           TEXT NOT NULL,
  public_id     TEXT,
  thumbnail_url TEXT,
  caption       TEXT,
  description   TEXT,
  category      TEXT,
  collection_id INTEGER REFERENCES media_collections(id) ON DELETE SET NULL,
  project_id    INTEGER REFERENCES projects(id) ON DELETE SET NULL,
  featured      BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order    INTEGER NOT NULL DEFAULT 0,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_media_collection ON media(collection_id);
CREATE INDEX IF NOT EXISTS idx_media_project ON media(project_id);
CREATE INDEX IF NOT EXISTS idx_media_type ON media(type);

-- ---------- Certificates ----------
CREATE TABLE IF NOT EXISTS certificates (
  id                  SERIAL PRIMARY KEY,
  name                TEXT NOT NULL,
  issuing_institution TEXT,
  issue_date          DATE,
  expiration_date     DATE,
  description         TEXT,
  image_url           TEXT,
  pdf_url             TEXT,
  verification_link   TEXT,
  category            TEXT,
  published           BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order          INTEGER NOT NULL DEFAULT 0
);

-- ---------- Achievements ----------
CREATE TABLE IF NOT EXISTS achievements (
  id           SERIAL PRIMARY KEY,
  title        TEXT NOT NULL,
  category     TEXT,
  organization TEXT,
  date         DATE,
  description  TEXT,
  photo_url    TEXT,
  documents    JSONB NOT NULL DEFAULT '[]'::jsonb,
  sort_order   INTEGER NOT NULL DEFAULT 0
);

-- ---------- Contact messages ----------
CREATE TABLE IF NOT EXISTS contact_messages (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  subject    TEXT NOT NULL,
  message    TEXT NOT NULL,
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_contact_read ON contact_messages(is_read);

-- Reply tracking (added after initial release; safe to re-run).
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS reply_body TEXT;
ALTER TABLE contact_messages ADD COLUMN IF NOT EXISTS replied_at TIMESTAMPTZ;

-- ---------- Site settings (key/value) ----------
CREATE TABLE IF NOT EXISTS site_settings (
  key   TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- ---------- Social links ----------
CREATE TABLE IF NOT EXISTS social_links (
  id         SERIAL PRIMARY KEY,
  platform   TEXT NOT NULL,
  url        TEXT NOT NULL,
  label      TEXT,
  published  BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- ---------- Audit log (administrative actions) ----------
CREATE TABLE IF NOT EXISTS audit_logs (
  id          SERIAL PRIMARY KEY,
  admin_id    INTEGER REFERENCES admins(id) ON DELETE SET NULL,
  admin_email TEXT,
  action      TEXT NOT NULL,          -- create | update | delete | login | login_failed | password_change | reset
  entity      TEXT NOT NULL,          -- resource key, e.g. 'projects'
  entity_id   INTEGER,
  detail      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON audit_logs(entity);

-- ---------- Password reset tokens ----------
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id         SERIAL PRIMARY KEY,
  admin_id   INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at    TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reset_tokens_hash ON password_reset_tokens(token_hash);

