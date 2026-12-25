-- Recurring monthly payments (e.g. a friend's share of a credit card). Only adds tables; loans are untouched.
-- The months themselves are never stored: they are worked out from the plan (lib/plans.js),
-- so a month can't be created twice. Months are 'YYYY-MM'.
CREATE TABLE plans (
  id             TEXT PRIMARY KEY,
  person_id      TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  direction      TEXT NOT NULL DEFAULT 'lent' CHECK (direction IN ('lent', 'borrowed')),  -- 'lent' = they pay you, 'borrowed' = you pay them
  title          TEXT NOT NULL,
  currency       TEXT NOT NULL DEFAULT 'LKR',
  start_month    TEXT NOT NULL,          -- first month that is due
  payment_count  INTEGER CHECK (payment_count IS NULL OR payment_count > 0),  -- NULL = keeps going; paused months don't use one up
  end_month      TEXT,                   -- last month that is due, set when the plan is ended by hand
  note           TEXT,
  created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX plans_person ON plans(person_id);

-- Amount and due day from a given month onwards. A change adds a row, so past months keep what they had.
CREATE TABLE plan_terms (
  plan_id     TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  from_month  TEXT NOT NULL,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  due_day     INTEGER NOT NULL CHECK (due_day BETWEEN 1 AND 31),  -- 29-31 fall on the last day of shorter months
  PRIMARY KEY (plan_id, from_month)
);

CREATE TABLE plan_pauses (
  plan_id     TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  from_month  TEXT NOT NULL,
  to_month    TEXT,                      -- last paused month; NULL = still paused
  PRIMARY KEY (plan_id, from_month)
);

-- Each payment belongs to one month. Several part-payments for a month are fine.
CREATE TABLE plan_payments (
  id          TEXT PRIMARY KEY,
  plan_id     TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
  month       TEXT NOT NULL,
  amount      INTEGER NOT NULL CHECK (amount > 0),
  paid_on     TEXT NOT NULL,             -- YYYY-MM-DD
  note        TEXT,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX plan_payments_plan ON plan_payments(plan_id, month);
