// Lend API. Tracks money lent to and borrowed from friends. All amounts are integers in minor units (cents). Dates are YYYY-MM-DD.
//
// GET    /api/summary              everyone, with lent/paid totals per currency
// POST   /api/people               { name, phone?, note? }
// GET    /api/people/:id           person + loans + repayments + documents
// PATCH  /api/people/:id           { name?, phone?, note? }
// DELETE /api/people/:id           removes their loans, repayments and files too
// POST   /api/loans                { person_id, direction, amount, currency, lent_on, due_on?, reason?, note? }
//                                   direction: 'lent' (they owe you) or 'borrowed' (you owe them)
// PATCH  /api/loans/:id            any of the above except person_id
// DELETE /api/loans/:id
// POST   /api/repayments           { loan_id, amount, paid_on, note? }
// DELETE /api/repayments/:id
// POST   /api/documents            multipart: file, loan_id, repayment_id?
// GET    /api/documents/:id        the file
// DELETE /api/documents/:id
// POST   /api/plans                a monthly payment: { person_id, direction, title, currency, amount, due_day, start_month, payment_count?, note? }
//                                   direction: 'lent' (they pay you) or 'borrowed' (you pay them). Months are 'YYYY-MM'.
// PATCH  /api/plans/:id            { title?, note?, payment_count?, start_month?, direction?, currency? }
//                                   { amount, due_day, from_month }  new terms from that month on
//                                   { pause_from } | { resume_from } | { end_month }
// DELETE /api/plans/:id            removes its payments too
// POST   /api/plan-payments        { plan_id, paid_on, note?, months: [{ month, amount }] }  all saved, or none
// DELETE /api/plan-payments/:id
// GET    /api/export               full JSON backup (file metadata only)
//
// summary and people/:id take ?today=YYYY-MM-DD, the date on the phone, so months open at local midnight.

import { addMonths, buildPlan, changeTerms, misfit, pauseFrom, resumeFrom } from '../../lib/plans.js';

const CURRENCIES = ['LKR', 'USD', 'AED', 'SAR', 'QAR', 'GBP', 'EUR', 'INR', 'AUD', 'CAD', 'SGD'];
const MAX_FILE = 15 * 1024 * 1024;
const MAX_AMOUNT = 1e13;
const INLINE_TYPES = /^(image\/(png|jpe?g|webp|gif|heic|heif)|application\/pdf)$/i;

class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
});
const fail = (status, message) => { throw new HttpError(status, message); };

// ---------- validation ----------
const text = (v, max, field, required = false) => {
  const s = v == null ? '' : String(v).trim();
  if (required && !s) fail(400, `${field} is required.`);
  if (s.length > max) fail(400, `${field} is too long (max ${max} characters).`);
  return s || null;
};
const date = (v, field, required = false) => {
  if (v == null || v === '') { if (required) fail(400, `${field} is required.`); return null; }
  const s = String(v);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(`${s}T00:00:00Z`))) fail(400, `${field} must be a valid date.`);
  return s;
};
const amount = (v, field = 'Amount') => {
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0 || n > MAX_AMOUNT) fail(400, `${field} must be more than zero.`);
  return n;
};
const direction = (v) => {
  const d = String(v || 'lent');
  if (d !== 'lent' && d !== 'borrowed') fail(400, 'Direction must be lent or borrowed.');
  return d;
};
const currency = (v) => {
  const c = String(v || 'LKR').toUpperCase();
  if (!CURRENCIES.includes(c)) fail(400, 'Unsupported currency.');
  return c;
};
const month = (v, field) => {
  const s = String(v || '');
  if (!/^(20|21)\d{2}-(0[1-9]|1[0-2])$/.test(s)) fail(400, `${field} must be a month.`);
  return s;
};
const wholeNumber = (v, min, max, field) => {
  const n = Number(v);
  if (!Number.isInteger(n) || n < min || n > max) fail(400, `${field} must be between ${min} and ${max}.`);
  return n;
};
const monthName = (m) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const todayFrom = (url) => date(url.searchParams.get('today'), 'Today') || new Date().toISOString().slice(0, 10);
const body = async (request) => {
  try { return await request.json(); } catch { fail(400, 'Expected a JSON body.'); }
};
const one = async (db, sql, ...args) => db.prepare(sql).bind(...args).first();
const all = async (db, sql, ...args) => (await db.prepare(sql).bind(...args).all()).results;
const mustFind = async (db, table, id, label) => {
  const row = await one(db, `SELECT * FROM ${table} WHERE id = ?`, id);
  if (!row) fail(404, `${label} not found.`);
  return row;
};
const paidOn = async (db, loanId) => (await one(db, 'SELECT COALESCE(SUM(amount), 0) AS paid FROM repayments WHERE loan_id = ?', loanId)).paid;

async function deleteFiles(env, keys) {
  for (let i = 0; i < keys.length; i += 1000) await env.DOCS.delete(keys.slice(i, i + 1000));
}

// ---------- handlers ----------
async function summary(env, today) {
  const rows = await all(env.DB, `
    SELECT p.id, p.name, p.phone, p.created_at,
           l.currency, l.direction,
           COUNT(l.id)                                  AS loans,
           COALESCE(SUM(l.amount), 0)                   AS lent,
           COALESCE(SUM(r.paid), 0)                     AS paid,
           SUM(CASE WHEN l.amount > COALESCE(r.paid, 0) THEN 1 ELSE 0 END) AS open_loans,
           MAX(MAX(COALESCE(l.lent_on, ''), COALESCE(r.last_paid, ''))) AS last_activity,
           MIN(CASE WHEN l.amount > COALESCE(r.paid, 0) AND l.due_on IS NOT NULL THEN l.due_on END) AS next_due
    FROM people p
    LEFT JOIN loans l ON l.person_id = p.id
    LEFT JOIN (SELECT loan_id, SUM(amount) AS paid, MAX(paid_on) AS last_paid FROM repayments GROUP BY loan_id) r ON r.loan_id = l.id
    GROUP BY p.id, l.currency, l.direction
    ORDER BY p.name COLLATE NOCASE`);
  const people = new Map();
  for (const r of rows) {
    if (!people.has(r.id)) people.set(r.id, { id: r.id, name: r.name, phone: r.phone, created_at: r.created_at, loans: 0, open_loans: 0, last_activity: '', next_due: { lent: null, borrowed: null }, totals: [] });
    const p = people.get(r.id);
    if (!r.currency) continue;
    p.loans += r.loans;
    p.open_loans += r.open_loans;
    if (r.last_activity > p.last_activity) p.last_activity = r.last_activity;
    const nd = p.next_due[r.direction];
    if (r.next_due && (!nd || r.next_due < nd)) p.next_due[r.direction] = r.next_due;
    p.totals.push({ direction: r.direction, currency: r.currency, principal: r.lent, paid: r.paid, outstanding: r.lent - r.paid });
  }
  // Loan totals above are for loans only. Monthly payments travel separately and the page adds them up.
  const plans = (await loadPlans(env.DB)).map((r) => buildPlan(r, today));
  return json({ people: [...people.values()], plans, currencies: CURRENCIES });
}

async function getPerson(env, id, today) {
  const person = await mustFind(env.DB, 'people', id, 'Person');
  const loans = await all(env.DB, 'SELECT * FROM loans WHERE person_id = ? ORDER BY lent_on DESC, created_at DESC', id);
  const repayments = await all(env.DB, `SELECT r.* FROM repayments r JOIN loans l ON l.id = r.loan_id WHERE l.person_id = ? ORDER BY r.paid_on DESC, r.created_at DESC`, id);
  const documents = await all(env.DB, `SELECT d.id, d.loan_id, d.repayment_id, d.filename, d.content_type, d.size, d.created_at FROM documents d JOIN loans l ON l.id = d.loan_id WHERE l.person_id = ? ORDER BY d.created_at`, id);
  for (const l of loans) {
    l.repayments = repayments.filter((r) => r.loan_id === l.id);
    l.documents = documents.filter((d) => d.loan_id === l.id);
    l.paid = l.repayments.reduce((s, r) => s + r.amount, 0);
    l.balance = l.amount - l.paid;
  }
  const plans = (await loadPlans(env.DB, 'person_id', id)).map((r) => buildPlan(r, today));
  return json({ person, loans, plans, currencies: CURRENCIES });
}

async function createPerson(env, request) {
  const b = await body(request);
  const row = { id: crypto.randomUUID(), name: text(b.name, 80, 'Name', true), phone: text(b.phone, 30, 'Phone'), note: text(b.note, 1000, 'Note') };
  await env.DB.prepare('INSERT INTO people (id, name, phone, note) VALUES (?, ?, ?, ?)').bind(row.id, row.name, row.phone, row.note).run();
  return json(row, 201);
}

async function updatePerson(env, id, request) {
  const p = await mustFind(env.DB, 'people', id, 'Person');
  const b = await body(request);
  const name = 'name' in b ? text(b.name, 80, 'Name', true) : p.name;
  const phone = 'phone' in b ? text(b.phone, 30, 'Phone') : p.phone;
  const note = 'note' in b ? text(b.note, 1000, 'Note') : p.note;
  await env.DB.prepare('UPDATE people SET name = ?, phone = ?, note = ? WHERE id = ?').bind(name, phone, note, id).run();
  return json({ ...p, name, phone, note });
}

async function deletePerson(env, id) {
  await mustFind(env.DB, 'people', id, 'Person');
  const keys = (await all(env.DB, 'SELECT d.r2_key FROM documents d JOIN loans l ON l.id = d.loan_id WHERE l.person_id = ?', id)).map((r) => r.r2_key);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM documents WHERE loan_id IN (SELECT id FROM loans WHERE person_id = ?)').bind(id),
    env.DB.prepare('DELETE FROM repayments WHERE loan_id IN (SELECT id FROM loans WHERE person_id = ?)').bind(id),
    env.DB.prepare('DELETE FROM loans WHERE person_id = ?').bind(id),
    ...['plan_payments', 'plan_pauses', 'plan_terms'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE plan_id IN (SELECT id FROM plans WHERE person_id = ?)`).bind(id)),
    env.DB.prepare('DELETE FROM plans WHERE person_id = ?').bind(id),
    env.DB.prepare('DELETE FROM people WHERE id = ?').bind(id),
  ]);
  await deleteFiles(env, keys);
  return json({ ok: true });
}

async function createLoan(env, request) {
  const b = await body(request);
  await mustFind(env.DB, 'people', String(b.person_id || ''), 'Person');
  const row = {
    id: crypto.randomUUID(), person_id: String(b.person_id), direction: direction(b.direction), amount: amount(b.amount), currency: currency(b.currency),
    lent_on: date(b.lent_on, 'Date', true), due_on: date(b.due_on, 'Due date'),
    reason: text(b.reason, 200, 'Reason'), note: text(b.note, 2000, 'Note'),
  };
  if (row.due_on && row.due_on < row.lent_on) fail(400, 'Due date cannot be before the start date.');
  await env.DB.prepare('INSERT INTO loans (id, person_id, direction, amount, currency, lent_on, due_on, reason, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(row.id, row.person_id, row.direction, row.amount, row.currency, row.lent_on, row.due_on, row.reason, row.note).run();
  return json(row, 201);
}

async function updateLoan(env, id, request) {
  const l = await mustFind(env.DB, 'loans', id, 'Loan');
  const b = await body(request);
  const next = {
    direction: 'direction' in b ? direction(b.direction) : l.direction,
    amount: 'amount' in b ? amount(b.amount) : l.amount,
    currency: 'currency' in b ? currency(b.currency) : l.currency,
    lent_on: 'lent_on' in b ? date(b.lent_on, 'Date', true) : l.lent_on,
    due_on: 'due_on' in b ? date(b.due_on, 'Due date') : l.due_on,
    reason: 'reason' in b ? text(b.reason, 200, 'Reason') : l.reason,
    note: 'note' in b ? text(b.note, 2000, 'Note') : l.note,
  };
  if (next.due_on && next.due_on < next.lent_on) fail(400, 'Due date cannot be before the start date.');
  const paid = await paidOn(env.DB, id);
  if (next.amount < paid) fail(400, 'Amount cannot be less than what has already been repaid.');
  await env.DB.prepare('UPDATE loans SET direction = ?, amount = ?, currency = ?, lent_on = ?, due_on = ?, reason = ?, note = ? WHERE id = ?')
    .bind(next.direction, next.amount, next.currency, next.lent_on, next.due_on, next.reason, next.note, id).run();
  return json({ ...l, ...next });
}

async function deleteLoan(env, id) {
  await mustFind(env.DB, 'loans', id, 'Loan');
  const keys = (await all(env.DB, 'SELECT r2_key FROM documents WHERE loan_id = ?', id)).map((r) => r.r2_key);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM documents WHERE loan_id = ?').bind(id),
    env.DB.prepare('DELETE FROM repayments WHERE loan_id = ?').bind(id),
    env.DB.prepare('DELETE FROM loans WHERE id = ?').bind(id),
  ]);
  await deleteFiles(env, keys);
  return json({ ok: true });
}

async function createRepayment(env, request) {
  const b = await body(request);
  const loan = await mustFind(env.DB, 'loans', String(b.loan_id || ''), 'Loan');
  const row = { id: crypto.randomUUID(), loan_id: loan.id, amount: amount(b.amount), paid_on: date(b.paid_on, 'Date paid', true), note: text(b.note, 1000, 'Note') };
  // Insert only if it does not take the loan past zero (checked inside the same statement).
  const res = await env.DB.prepare(`
    INSERT INTO repayments (id, loan_id, amount, paid_on, note)
    SELECT ?, ?, ?, ?, ?
    WHERE (SELECT amount FROM loans WHERE id = ?) - (SELECT COALESCE(SUM(amount), 0) FROM repayments WHERE loan_id = ?) >= ?`)
    .bind(row.id, row.loan_id, row.amount, row.paid_on, row.note, loan.id, loan.id, row.amount).run();
  if (!res.meta.changes) fail(400, 'That is more than the remaining balance on this loan.');
  return json(row, 201);
}

async function deleteRepayment(env, id) {
  await mustFind(env.DB, 'repayments', id, 'Repayment');
  const keys = (await all(env.DB, 'SELECT r2_key FROM documents WHERE repayment_id = ?', id)).map((r) => r.r2_key);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM documents WHERE repayment_id = ?').bind(id),
    env.DB.prepare('DELETE FROM repayments WHERE id = ?').bind(id),
  ]);
  await deleteFiles(env, keys);
  return json({ ok: true });
}

// ---------- monthly payments ----------
// Plans with everything lib/plans.js needs: all of them, or those matching one column (person_id or id).
async function loadPlans(db, column, value) {
  const where = column ? `WHERE ${column} = ?` : '';
  const args = column ? [value] : [];
  const child = (table, order) => all(db, `SELECT * FROM ${table} WHERE plan_id IN (SELECT id FROM plans ${where}) ORDER BY ${order}`, ...args);
  const [plans, terms, pauses, payments] = await Promise.all([
    all(db, `SELECT * FROM plans ${where} ORDER BY created_at`, ...args),
    child('plan_terms', 'from_month'), child('plan_pauses', 'from_month'), child('plan_payments', 'paid_on, created_at'),
  ]);
  const of = (rows, id) => rows.filter((r) => r.plan_id === id);
  return plans.map((plan) => ({ plan, terms: of(terms, plan.id), pauses: of(pauses, plan.id), payments: of(payments, plan.id) }));
}
async function mustFindPlan(db, id) {
  const [record] = await loadPlans(db, 'id', String(id || ''));
  if (!record) fail(404, 'Monthly payment not found.');
  return record;
}
const paymentCount = (v) => (v == null || v === '' ? null : wholeNumber(v, 1, 600, 'Number of months'));
const dueDay = (v) => wholeNumber(v, 1, 31, 'Due day');
const insertTerm = (db, id, t) => db.prepare('INSERT INTO plan_terms (plan_id, from_month, amount, due_day) VALUES (?, ?, ?, ?)').bind(id, t.from_month, t.amount, t.due_day);

async function createPlan(env, request) {
  const b = await body(request);
  await mustFind(env.DB, 'people', String(b.person_id || ''), 'Person');
  const row = {
    id: crypto.randomUUID(), person_id: String(b.person_id), direction: direction(b.direction), title: text(b.title, 80, 'What it is for', true),
    currency: currency(b.currency), start_month: month(b.start_month, 'First month'), payment_count: paymentCount(b.payment_count), note: text(b.note, 2000, 'Note'),
  };
  const term = { from_month: row.start_month, amount: amount(b.amount), due_day: dueDay(b.due_day) };
  await env.DB.batch([
    env.DB.prepare('INSERT INTO plans (id, person_id, direction, title, currency, start_month, payment_count, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(row.id, row.person_id, row.direction, row.title, row.currency, row.start_month, row.payment_count, row.note),
    insertTerm(env.DB, row.id, term),
  ]);
  return json(row, 201);
}

async function updatePlan(env, id, request) {
  const record = await mustFindPlan(env.DB, id);
  const b = await body(request);
  const plan = { ...record.plan };
  let { terms, pauses } = record;

  if ('title' in b) plan.title = text(b.title, 80, 'What it is for', true);
  if ('note' in b) plan.note = text(b.note, 2000, 'Note');
  if ('direction' in b) plan.direction = direction(b.direction);
  if ('currency' in b) plan.currency = currency(b.currency);
  if (record.payments.length && (plan.direction !== record.plan.direction || plan.currency !== record.plan.currency)) {
    fail(400, 'The currency and direction can’t change once a payment is recorded.');
  }
  if ('payment_count' in b) plan.payment_count = paymentCount(b.payment_count);
  if ('start_month' in b) plan.start_month = month(b.start_month, 'First month');
  if ('amount' in b || 'due_day' in b) {
    const from = month(b.from_month, 'The month the change starts');
    // From the first month means correcting the whole plan, so nothing older is kept.
    terms = changeTerms(from <= plan.start_month ? [] : terms, from, amount(b.amount), dueDay(b.due_day));
  }
  if ('end_month' in b) {
    plan.end_month = month(b.end_month, 'Last month');
  }
  if ('pause_from' in b) {
    const from = month(b.pause_from, 'Pause month');
    if (from < plan.start_month) fail(400, 'It can’t be paused before it starts.');
    pauses = pauseFrom(pauses, from);
  }
  if ('resume_from' in b) {
    const from = month(b.resume_from, 'Resume month');
    pauses = resumeFrom(pauses, from);
    // Starting again after it was ended: the months in between were never owed.
    if (plan.end_month) {
      const gap = addMonths(plan.end_month, 1);
      if (gap < from) pauses = resumeFrom(pauseFrom(pauses, gap), from);
      plan.end_month = null;
    }
  }

  if (plan.end_month && plan.end_month < plan.start_month) fail(400, 'It can’t end before it starts. Delete it instead.');
  const bad = misfit({ plan, terms, pauses, payments: record.payments });
  if (bad) {
    fail(400, bad.why === 'over'
      ? `${monthName(bad.month)} already has more than that paid. Start the change from a later month, or delete that payment first.`
      : `${monthName(bad.month)} already has a payment, so it has to stay in the plan. Pick a later month, or delete that payment first.`);
  }

  await env.DB.batch([
    env.DB.prepare('UPDATE plans SET title = ?, note = ?, direction = ?, currency = ?, start_month = ?, payment_count = ?, end_month = ? WHERE id = ?')
      .bind(plan.title, plan.note, plan.direction, plan.currency, plan.start_month, plan.payment_count, plan.end_month, id),
    env.DB.prepare('DELETE FROM plan_terms WHERE plan_id = ?').bind(id),
    ...terms.map((t) => insertTerm(env.DB, id, t)),
    env.DB.prepare('DELETE FROM plan_pauses WHERE plan_id = ?').bind(id),
    ...pauses.map((p) => env.DB.prepare('INSERT INTO plan_pauses (plan_id, from_month, to_month) VALUES (?, ?, ?)').bind(id, p.from_month, p.to_month)),
  ]);
  return json(plan);
}

async function deletePlan(env, id) {
  await mustFindPlan(env.DB, id);
  await env.DB.batch([
    ...['plan_payments', 'plan_pauses', 'plan_terms'].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE plan_id = ?`).bind(id)),
    env.DB.prepare('DELETE FROM plans WHERE id = ?').bind(id),
  ]);
  return json({ ok: true });
}

async function createPlanPayment(env, request) {
  const b = await body(request);
  const record = await mustFindPlan(env.DB, b.plan_id);
  const paid_on = date(b.paid_on, 'Date paid', true);
  const note = text(b.note, 1000, 'Note');
  if (!Array.isArray(b.months) || !b.months.length || b.months.length > 200) fail(400, 'Choose which month this pays.');
  const built = buildPlan(record, todayFrom(new URL(request.url)));
  const rows = b.months.map((x) => {
    const m = built.months.find((y) => y.month === String(x?.month || ''));
    if (!m) fail(400, 'That month is not part of this plan.');
    return { id: crypto.randomUUID(), month: m.month, amount: amount(x.amount), due: m.amount };
  });
  // The check runs inside each insert: if a month is already covered the amount becomes NULL, the insert fails,
  // and the whole batch is undone. So a double tap or a repeated request can never pay a month twice.
  try {
    await env.DB.batch(rows.map((r) => env.DB.prepare(`
      INSERT INTO plan_payments (id, plan_id, month, amount, paid_on, note)
      VALUES (?, ?, ?, CASE WHEN ? - (SELECT COALESCE(SUM(amount), 0) FROM plan_payments WHERE plan_id = ? AND month = ?) >= ? THEN ? END, ?, ?)`)
      .bind(r.id, b.plan_id, r.month, r.due, b.plan_id, r.month, r.amount, r.amount, paid_on, note)));
  } catch (e) {
    if (/NOT NULL constraint failed: plan_payments\.amount/.test(String(e?.message))) fail(400, 'That is more than what is left for that month. It may already be recorded.');
    throw e;
  }
  return json({ payments: rows.map((r) => ({ id: r.id, month: r.month, amount: r.amount })) }, 201);
}

async function deletePlanPayment(env, id) {
  await mustFind(env.DB, 'plan_payments', id, 'Payment');
  await env.DB.prepare('DELETE FROM plan_payments WHERE id = ?').bind(id).run();
  return json({ ok: true });
}

async function uploadDocument(env, request) {
  let form;
  try { form = await request.formData(); } catch { fail(400, 'Expected a file upload.'); }
  const file = form.get('file');
  if (!file || typeof file === 'string') fail(400, 'No file attached.');
  if (file.size > MAX_FILE) fail(413, 'Files can be up to 15 MB.');
  if (!file.size) fail(400, 'That file is empty.');
  const loan = await mustFind(env.DB, 'loans', String(form.get('loan_id') || ''), 'Loan');
  const repaymentId = form.get('repayment_id') ? String(form.get('repayment_id')) : null;
  if (repaymentId) {
    const r = await mustFind(env.DB, 'repayments', repaymentId, 'Repayment');
    if (r.loan_id !== loan.id) fail(400, 'That repayment belongs to a different loan.');
  }
  const id = crypto.randomUUID();
  const filename = String(file.name || 'document').replace(/[\\/\u0000-\u001f]/g, '_').slice(0, 150) || 'document';
  const contentType = String(file.type || 'application/octet-stream').slice(0, 100);
  const key = `loans/${loan.id}/${id}`;
  await env.DOCS.put(key, file.stream(), { httpMetadata: { contentType } });
  await env.DB.prepare('INSERT INTO documents (id, loan_id, repayment_id, r2_key, filename, content_type, size) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .bind(id, loan.id, repaymentId, key, filename, contentType, file.size).run();
  return json({ id, loan_id: loan.id, repayment_id: repaymentId, filename, content_type: contentType, size: file.size }, 201);
}

async function getDocument(env, id, url) {
  const d = await mustFind(env.DB, 'documents', id, 'Document');
  const obj = await env.DOCS.get(d.r2_key);
  if (!obj) fail(404, 'File is missing from storage.');
  const inline = INLINE_TYPES.test(d.content_type || '') && url.searchParams.get('download') !== '1';
  const ascii = d.filename.replace(/[^\x20-\x7e]/g, '_').replace(/"/g, '');
  return new Response(obj.body, {
    headers: {
      'Content-Type': inline ? d.content_type : 'application/octet-stream',
      'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(d.filename)}`,
      'Content-Security-Policy': "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
}

async function deleteDocument(env, id) {
  const d = await mustFind(env.DB, 'documents', id, 'Document');
  await env.DB.prepare('DELETE FROM documents WHERE id = ?').bind(id).run();
  await env.DOCS.delete(d.r2_key);
  return json({ ok: true });
}

async function exportAll(env) {
  const [people, loans, repayments, documents, plans, plan_terms, plan_pauses, plan_payments] = await Promise.all([
    all(env.DB, 'SELECT * FROM people ORDER BY created_at'),
    all(env.DB, 'SELECT * FROM loans ORDER BY lent_on'),
    all(env.DB, 'SELECT * FROM repayments ORDER BY paid_on'),
    all(env.DB, 'SELECT id, loan_id, repayment_id, filename, content_type, size, created_at FROM documents ORDER BY created_at'),
    all(env.DB, 'SELECT * FROM plans ORDER BY created_at'),
    all(env.DB, 'SELECT * FROM plan_terms ORDER BY plan_id, from_month'),
    all(env.DB, 'SELECT * FROM plan_pauses ORDER BY plan_id, from_month'),
    all(env.DB, 'SELECT * FROM plan_payments ORDER BY paid_on'),
  ]);
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify({ exported_at: new Date().toISOString(), note: 'Amounts are in minor units (divide by 100).', people, loans, repayments, documents, plans, plan_terms, plan_pauses, plan_payments }, null, 2), {
    headers: { 'Content-Type': 'application/json', 'Content-Disposition': `attachment; filename="lend-backup-${stamp}.json"`, 'Cache-Control': 'no-store' },
  });
}

// ---------- router ----------
export async function onRequest({ request, env, params }) {
  const url = new URL(request.url);
  const [resource, id, extra] = [].concat(params.path || []);
  const m = request.method;
  try {
    if (extra !== undefined) fail(404, 'Not found.');
    // Basic CSRF guard: state-changing calls must come from this app's own pages.
    if (m !== 'GET' && m !== 'HEAD') {
      const origin = request.headers.get('Origin');
      if (origin && origin !== url.origin) fail(403, 'Cross-site request blocked.');
    }
    if (resource === 'summary' && !id && m === 'GET') return await summary(env, todayFrom(url));
    if (resource === 'export' && !id && m === 'GET') return await exportAll(env);
    if (resource === 'people') {
      if (!id && m === 'POST') return await createPerson(env, request);
      if (id && m === 'GET') return await getPerson(env, id, todayFrom(url));
      if (id && m === 'PATCH') return await updatePerson(env, id, request);
      if (id && m === 'DELETE') return await deletePerson(env, id);
    }
    if (resource === 'loans') {
      if (!id && m === 'POST') return await createLoan(env, request);
      if (id && m === 'PATCH') return await updateLoan(env, id, request);
      if (id && m === 'DELETE') return await deleteLoan(env, id);
    }
    if (resource === 'repayments') {
      if (!id && m === 'POST') return await createRepayment(env, request);
      if (id && m === 'DELETE') return await deleteRepayment(env, id);
    }
    if (resource === 'plans') {
      if (!id && m === 'POST') return await createPlan(env, request);
      if (id && m === 'PATCH') return await updatePlan(env, id, request);
      if (id && m === 'DELETE') return await deletePlan(env, id);
    }
    if (resource === 'plan-payments') {
      if (!id && m === 'POST') return await createPlanPayment(env, request);
      if (id && m === 'DELETE') return await deletePlanPayment(env, id);
    }
    if (resource === 'documents') {
      if (!id && m === 'POST') return await uploadDocument(env, request);
      if (id && m === 'GET') return await getDocument(env, id, url);
      if (id && m === 'DELETE') return await deleteDocument(env, id);
    }
    fail(404, 'Not found.');
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status);
    console.error(e);
    return json({ error: 'Something went wrong. Please try again.' }, 500);
  }
}
