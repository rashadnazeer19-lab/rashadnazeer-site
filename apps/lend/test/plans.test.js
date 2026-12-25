// npm test. Made-up numbers only.
import test from 'node:test';
import assert from 'node:assert/strict';
import { addMonths, buildPlan, changeTerms, dueDate, misfit, pauseFrom, resumeFrom } from '../lib/plans.js';

const rec = (plan = {}, { amount = 1000, day = 25, terms, pauses = [], payments = [] } = {}) => ({
  plan: { id: 'x', start_month: '2026-10', payment_count: null, end_month: null, ...plan },
  terms: terms || [{ from_month: plan.start_month || '2026-10', amount, due_day: day }],
  pauses,
  payments: payments.map(([month, amt, paid_on = `${month}-01`], i) => ({ id: String(i), month, amount: amt, paid_on })),
});
const open = (p) => p.months.filter((m) => !m.upcoming).map((m) => m.month);

test('month arithmetic crosses years', () => {
  assert.equal(addMonths('2026-12', 1), '2027-01');
  assert.equal(addMonths('2027-01', -1), '2026-12');
  assert.equal(addMonths('2026-01', 35), '2028-12');
});

test('short months use their last day, and the day comes back afterwards', () => {
  assert.deepEqual(['2027-01', '2027-02', '2027-03', '2027-04'].map((m) => dueDate(m, 31)), ['2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30']);
  assert.equal(dueDate('2028-02', 30), '2028-02-29');
  assert.equal(dueDate('2027-02', 28), '2027-02-28');
});

test('missed months add up, each once', () => {
  const p = buildPlan(rec(), '2026-12-10');
  assert.deepEqual(open(p), ['2026-10', '2026-11', '2026-12']);
  assert.equal(p.owed, 3000);
  assert.equal(p.late, 2000);
  assert.equal(p.late_months, 2);
  assert.equal(p.next_due, '2026-10-25');
  assert.equal(new Set(p.months.map((m) => m.month)).size, p.months.length);
});

test('due on the day, late the day after; new month opens on the 1st', () => {
  const at = (d) => buildPlan(rec({ start_month: '2026-11' }, { day: 31 }), d);
  assert.equal(at('2026-11-30').late, 0);
  assert.equal(at('2026-11-30').owed, 1000);
  assert.equal(at('2026-12-01').late, 1000);
  assert.equal(at('2026-12-01').owed, 2000);
});

test('part-paid, paid and paid ahead', () => {
  const p = buildPlan(rec({}, { payments: [['2026-10', 1000], ['2026-11', 400], ['2027-01', 1000]] }), '2026-12-10');
  assert.deepEqual(p.months.slice(0, 4).map((m) => m.status), ['paid', 'part', 'due', 'paid']);
  assert.equal(p.owed, 1600);           // January's early payment does not hide what is owed now
  assert.equal(p.paid, 1400);
  assert.equal(p.paid_ahead, 1000);
  assert.equal(p.billed, p.owed + p.paid);
});

test('a plan that has not started owes nothing', () => {
  const p = buildPlan(rec({ start_month: '2027-02' }), '2026-12-10');
  assert.equal(p.state, 'upcoming');
  assert.equal(p.owed, 0);
  assert.equal(p.next_due, '2027-02-25');
});

test('fixed number of months stops by itself, and debts stay', () => {
  const p = buildPlan(rec({ payment_count: 2 }, { payments: [['2026-10', 1000]] }), '2027-05-10');
  assert.equal(p.state, 'ended');
  assert.equal(p.last_month, '2026-11');
  assert.equal(p.owed, 1000);
});

test('pausing skips months and moves a fixed plan later', () => {
  const p = buildPlan(rec({ payment_count: 3 }, { pauses: [{ from_month: '2026-11', to_month: '2026-12' }] }), '2027-06-01');
  assert.deepEqual(p.months.map((m) => m.month), ['2026-10', '2027-01', '2027-02']);
  assert.equal(p.owed, 3000);
  const q = buildPlan(rec({}, { pauses: [{ from_month: '2026-12', to_month: null }] }), '2027-06-01');
  assert.equal(q.state, 'paused');
  assert.equal(q.owed, 2000);
});

test('ending by hand', () => {
  const p = buildPlan(rec({ end_month: '2026-12' }), '2026-12-10');
  assert.equal(p.state, 'active');
  assert.equal(p.last_month, '2026-12');
  assert.equal(buildPlan(rec({ end_month: '2026-12' }), '2027-01-01').state, 'ended');
});

test('changing the amount leaves earlier months alone', () => {
  const r = rec();
  r.terms = changeTerms(r.terms, '2026-12', 1500, 5);
  const p = buildPlan(r, '2026-12-10');
  assert.deepEqual(p.months.slice(0, 4).map((m) => [m.amount, m.due_on]), [[1000, '2026-10-25'], [1000, '2026-11-25'], [1500, '2026-12-05'], [1500, '2027-01-05']]);
});

test('edits that would strand a payment are caught', () => {
  const pays = { payments: [['2026-12', 1000]] };
  assert.equal(misfit(rec({}, pays)), null);
  assert.deepEqual(misfit(rec({ end_month: '2026-11' }, pays)), { month: '2026-12', why: 'gone' });
  assert.deepEqual(misfit(rec({}, { ...pays, amount: 900 })), { month: '2026-12', why: 'over' });
  assert.deepEqual(misfit(rec({}, { ...pays, pauses: [{ from_month: '2026-12', to_month: null }] })), { month: '2026-12', why: 'gone' });
});

test('pause and resume', () => {
  const a = pauseFrom([], '2027-01');
  assert.deepEqual(a, [{ from_month: '2027-01', to_month: null }]);
  assert.deepEqual(resumeFrom(a, '2027-03'), [{ from_month: '2027-01', to_month: '2027-02' }]);
  assert.deepEqual(resumeFrom(a, '2027-01'), []);                       // changed your mind
  assert.deepEqual(pauseFrom([{ from_month: '2026-10', to_month: '2026-12' }], '2027-01'), [{ from_month: '2026-10', to_month: null }]);  // joins up
});
