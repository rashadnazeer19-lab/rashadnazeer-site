-- 'lent' = you gave money to them; 'borrowed' = you took money from them.
ALTER TABLE loans ADD COLUMN direction TEXT NOT NULL DEFAULT 'lent' CHECK (direction IN ('lent', 'borrowed'));
