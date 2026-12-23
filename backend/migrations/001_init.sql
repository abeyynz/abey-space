-- Abey's Space - initial PostgreSQL schema
-- Local development schema. Personal/sensitive records must be user-scoped before production.

CREATE TABLE IF NOT EXISTS journal_entries (
 id BIGSERIAL PRIMARY KEY,
 title VARCHAR(160) NOT NULL,
 content TEXT NOT NULL DEFAULT '',
 mood VARCHAR(32),
 entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(entry_date DESC);

CREATE TABLE IF NOT EXISTS notes (
 id BIGSERIAL PRIMARY KEY,
 title VARCHAR(160) NOT NULL,
 content TEXT NOT NULL DEFAULT '',
 color VARCHAR(24) NOT NULL DEFAULT 'pink',
 is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
 archived_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notes_active ON notes(is_pinned DESC, updated_at DESC) WHERE archived_at IS NULL;

CREATE TABLE IF NOT EXISTS books (
 id BIGSERIAL PRIMARY KEY,
 title VARCHAR(220) NOT NULL,
 author VARCHAR(180),
 genre VARCHAR(80),
 status VARCHAR(24) NOT NULL DEFAULT 'want_to_read' CHECK (status IN ('want_to_read','reading','finished','paused')),
 total_pages INTEGER CHECK (total_pages IS NULL OR total_pages > 0),
 current_page INTEGER NOT NULL DEFAULT 0 CHECK (current_page >= 0),
 personal_rating NUMERIC(2,1) CHECK (personal_rating IS NULL OR (personal_rating >= 0 AND personal_rating <= 10)),
 review TEXT,
 started_at DATE,
 finished_at DATE,
 cover_url TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CHECK (total_pages IS NULL OR current_page <= total_pages)
);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);

CREATE TABLE IF NOT EXISTS movies (
 id BIGSERIAL PRIMARY KEY,
 title VARCHAR(220) NOT NULL,
 media_type VARCHAR(20) NOT NULL DEFAULT 'movie' CHECK (media_type IN ('movie','series')),
 status VARCHAR(24) NOT NULL DEFAULT 'want_to_watch' CHECK (status IN ('want_to_watch','watching','watched')),
 genre VARCHAR(80),
 release_year INTEGER,
 personal_rating NUMERIC(2,1) CHECK (personal_rating IS NULL OR (personal_rating >= 0 AND personal_rating <= 10)),
 review TEXT,
 watched_at DATE,
 current_season INTEGER,
 current_episode INTEGER,
 poster_url TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_movies_status ON movies(status);

CREATE TABLE IF NOT EXISTS habits (
 id BIGSERIAL PRIMARY KEY,
 name VARCHAR(120) NOT NULL,
 description TEXT,
 color VARCHAR(24) NOT NULL DEFAULT 'pink',
 is_active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS habit_logs (
 id BIGSERIAL PRIMARY KEY,
 habit_id BIGINT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
 log_date DATE NOT NULL DEFAULT CURRENT_DATE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(habit_id, log_date)
);
CREATE INDEX IF NOT EXISTS idx_habit_logs_date ON habit_logs(log_date DESC);

-- Finance: store monetary values as NUMERIC, never floating point.
CREATE TABLE IF NOT EXISTS finance_categories (
 id BIGSERIAL PRIMARY KEY,
 name VARCHAR(80) NOT NULL,
 category_type VARCHAR(10) NOT NULL CHECK (category_type IN ('income','expense')),
 color VARCHAR(24) NOT NULL DEFAULT 'pink',
 icon VARCHAR(40),
 is_archived BOOLEAN NOT NULL DEFAULT FALSE,
 UNIQUE(name, category_type)
);
CREATE TABLE IF NOT EXISTS transactions (
 id BIGSERIAL PRIMARY KEY,
 title VARCHAR(160) NOT NULL,
 amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
 transaction_type VARCHAR(10) NOT NULL CHECK (transaction_type IN ('income','expense')),
 category_id BIGINT REFERENCES finance_categories(id) ON DELETE SET NULL,
 notes TEXT,
 transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type_date ON transactions(transaction_type, transaction_date DESC);

CREATE TABLE IF NOT EXISTS budgets (
 id BIGSERIAL PRIMARY KEY,
 category_id BIGINT REFERENCES finance_categories(id) ON DELETE SET NULL,
 name VARCHAR(120) NOT NULL,
 amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
 period_month DATE NOT NULL,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(category_id, period_month, name)
);
CREATE INDEX IF NOT EXISTS idx_budgets_period ON budgets(period_month);

CREATE TABLE IF NOT EXISTS subscriptions (
 id BIGSERIAL PRIMARY KEY,
 name VARCHAR(140) NOT NULL,
 amount NUMERIC(14,2) NOT NULL CHECK (amount >= 0),
 billing_cycle VARCHAR(12) NOT NULL CHECK (billing_cycle IN ('weekly','monthly','quarterly','yearly')),
 next_billing_date DATE,
 category VARCHAR(80),
 status VARCHAR(12) NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','cancelled')),
 notes TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status_due ON subscriptions(status, next_billing_date);

-- Gwoman is a separate module. These records are especially sensitive.
CREATE TABLE IF NOT EXISTS cycle_logs (
 id BIGSERIAL PRIMARY KEY,
 period_start DATE NOT NULL,
 period_end DATE,
 flow VARCHAR(16),
 symptoms TEXT[] NOT NULL DEFAULT '{}',
 mood VARCHAR(32),
 notes TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CHECK (period_end IS NULL OR period_end >= period_start)
);
CREATE INDEX IF NOT EXISTS idx_cycle_logs_start ON cycle_logs(period_start DESC);

CREATE TABLE IF NOT EXISTS fasting_summary (
 id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
 initial_debt_days INTEGER NOT NULL DEFAULT 0 CHECK (initial_debt_days >= 0),
 notes TEXT,
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
INSERT INTO fasting_summary (id, initial_debt_days) VALUES (1, 0) ON CONFLICT (id) DO NOTHING;
CREATE TABLE IF NOT EXISTS fasting_logs (
 id BIGSERIAL PRIMARY KEY,
 fast_date DATE NOT NULL,
 days_completed SMALLINT NOT NULL DEFAULT 1 CHECK (days_completed > 0),
 notes TEXT,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_fasting_logs_date ON fasting_logs(fast_date DESC);

CREATE TABLE IF NOT EXISTS memories (
 id BIGSERIAL PRIMARY KEY,
 title VARCHAR(160) NOT NULL,
 caption TEXT,
 image_url TEXT,
 location VARCHAR(160),
 memory_date DATE NOT NULL DEFAULT CURRENT_DATE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
