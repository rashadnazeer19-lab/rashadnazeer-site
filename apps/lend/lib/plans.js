// Works out the months of a recurring payment. No database access here, so it is easy to test (test/plans.test.js).
//
// A plan record is { plan, terms, pauses, payments } straight from the plan* tables.
// A month counts as owed from its 1st, is due on the due day, and is late the day after.

const AHEAD = 12;      // months ahead that can be paid early
const MAX_MONTHS = 1200;

export const monthOf = (date) => date.slice(0, 7);
export const addMonths = (month, n) => {
  const [y, m] = month.split('-').map(Number);
  const i = y * 12 + (m - 1) + n;
  return `${String(Math.floor(i / 12)).padStart(4, '0')}-${String((i % 12) + 1).padStart(2, '0')}`;
};
const daysIn = (month) => { const [y, m] = month.split('-').map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); };
export const dueDate = (month, day) => `${month}-${String(Math.min(day, daysIn(month))).padStart(2, '0')}`;

export const isPaused = (pauses, month) => pauses.some((p) => p.from_month <= month && (!p.to_month || p.to_month >= month));
// The latest change that has started by this month (or the first one, for months before any change).
export const termFor = (terms, month) => {
  const sorted = [...terms].sort((a, b) => a.from_month.localeCompare(b.from_month));
  return sorted.filter((t) => t.from_month <= month).pop() || sorted[0];
};

// Every month of the plan up to `until`, plus the paused ones, plus whether the plan is over by then.
function schedule({ plan, terms, pauses }, until) {
  const months = [];
  const skipped = [];
  let ended = false;
  for (let m = plan.start_month, i = 0; i < MAX_MONTHS; m = addMonths(m, 1), i++) {
    if ((plan.end_month && m > plan.end_month) || (plan.payment_count && months.length >= plan.payment_count)) { ended = true; break; }
    if (m > until) break;
    if (isPaused(pauses, m)) { skipped.push(m); continue; }
    const t = termFor(terms, m);
    months.push({ month: m, due_on: dueDate(m, t.due_day), amount: t.amount });
  }
  return { months, skipped, ended };
}

export function buildPlan(record, today) {
  const { plan, terms, pauses, payments } = record;
  const current = monthOf(today);
  const base = plan.start_month > current ? plan.start_month : current;
  const { months, skipped, ended } = schedule(record, addMonths(base, AHEAD));
  for (const m of months) {
    m.payments = payments.filter((p) => p.month === m.month);
    m.paid = m.payments.reduce((s, p) => s + p.amount, 0);
    m.balance = m.amount - m.paid;
    m.upcoming = m.month > current;            // not owed yet
    m.late = m.balance > 0 && m.due_on < today;
    m.status = m.balance <= 0 ? 'paid' : m.paid > 0 ? 'part' : m.upcoming ? 'upcoming' : 'due';
  }
  const open = months.filter((m) => !m.upcoming);
  const unpaid = months.filter((m) => m.balance > 0);
  const sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
  const pause = [...pauses].sort((a, b) => a.from_month.localeCompare(b.from_month)).find((p) => !p.to_month || p.to_month >= current) || null;
  const over = ended && !months.some((m) => m.month >= current) && !skipped.some((m) => m >= current);
  return {
    ...plan,
    current: termFor(terms, current),
    next_change: [...terms].sort((a, b) => a.from_month.localeCompare(b.from_month)).find((t) => t.from_month > base) || null,
    state: over ? 'ended' : isPaused(pauses, current) ? 'paused' : plan.start_month > current ? 'upcoming' : 'active',
    pause,
    months,
    skipped: skipped.filter((m) => m <= current),
    // The last month, once it is close enough to be known.
    last_month: ended && months.length ? months[months.length - 1].month : null,
    owed: sum(open, 'balance'),
    late: sum(open.filter((m) => m.late), 'balance'),
    late_months: open.filter((m) => m.late).length,
    billed: sum(open, 'amount'),
    paid: sum(open, 'paid'),
    paid_ahead: sum(months.filter((m) => m.upcoming), 'paid'),
    next_due: unpaid.length ? unpaid[0].due_on : null,
    last_paid: payments.reduce((d, p) => (p.paid_on > d ? p.paid_on : d), ''),
  };
}

// After an edit, every payment already recorded must still fit its month.
// Returns null when fine, or the first month that no longer fits.
export function misfit(record) {
  const paid = new Map();
  for (const p of record.payments) paid.set(p.month, (paid.get(p.month) || 0) + p.amount);
  if (!paid.size) return null;
  const sorted = [...paid.keys()].sort();
  const months = new Map(schedule(record, sorted[sorted.length - 1]).months.map((m) => [m.month, m.amount]));
  for (const m of sorted) {
    if (!months.has(m)) return { month: m, why: 'gone' };
    if (paid.get(m) > months.get(m)) return { month: m, why: 'over' };
  }
  return null;
}

// From `month` onwards use this amount and due day. Earlier months keep theirs.
export const changeTerms = (terms, month, amount, due_day) =>
  [...terms.filter((t) => t.from_month < month), { from_month: month, amount, due_day }];

export function pauseFrom(pauses, month) {
  const before = pauses.filter((p) => p.from_month < month);
  const touching = before.find((p) => !p.to_month || p.to_month >= addMonths(month, -1));
  if (touching) return before.map((p) => (p === touching ? { ...p, to_month: null } : p));
  return [...before, { from_month: month, to_month: null }];
}

// Months before `month` stay paused; from `month` on they are due again.
export const resumeFrom = (pauses, month) =>
  pauses.filter((p) => p.from_month < month).map((p) => (!p.to_month || p.to_month >= month ? { ...p, to_month: addMonths(month, -1) } : p));
