-- Amounts are stored as whole minor units (cents) to avoid rounding errors.
CREATE TABLE people (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  phone       TEXT,
  note        TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE loans (
  id          TEXT PRIMARY KEY,
  person_id   TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  currency    TEXT NOT NULL DEFAULT 'LKR',
  lent_on     TEXT NOT NULL,            -- YYYY-MM-DD
  due_on      TEXT,                     -- optional YYYY-MM-DD
  reason      TEXT,
  note        TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX loans_person ON loans(person_id);

CREATE TABLE repayments (
  id          TEXT PRIMARY KEY,
  loan_id     TEXT NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  paid_on     TEXT NOT NULL,            -- YYYY-MM-DD
  note        TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX repayments_loan ON repayments(loan_id);

-- Files live in R2; this table holds their metadata.
CREATE TABLE documents (
  id            TEXT PRIMARY KEY,
  loan_id       TEXT NOT NULL REFERENCES loans(id) ON DELETE CASCADE,
  repayment_id  TEXT REFERENCES repayments(id) ON DELETE CASCADE,
  r2_key        TEXT NOT NULL,
  filename      TEXT NOT NULL,
  content_type  TEXT,
  size          INTEGER,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX documents_loan ON documents(loan_id);
