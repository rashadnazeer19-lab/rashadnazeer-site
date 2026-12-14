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
// GET    /api/export               full JSON backup (file metadata only)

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
async function summary(env) {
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
  return json({ people: [...people.values()], currencies: CURRENCIES });
}

async function getPerson(env, id) {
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
  return json({ person, loans, currencies: CURRENCIES });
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
  const [people, loans, repayments, documents] = await Promise.all([
    all(env.DB, 'SELECT * FROM people ORDER BY created_at'),
    all(env.DB, 'SELECT * FROM loans ORDER BY lent_on'),
    all(env.DB, 'SELECT * FROM repayments ORDER BY paid_on'),
    all(env.DB, 'SELECT id, loan_id, repayment_id, filename, content_type, size, created_at FROM documents ORDER BY created_at'),
  ]);
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify({ exported_at: new Date().toISOString(), note: 'Amounts are in minor units (divide by 100).', people, loans, repayments, documents }, null, 2), {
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
    if (resource === 'summary' && !id && m === 'GET') return await summary(env);
    if (resource === 'export' && !id && m === 'GET') return await exportAll(env);
    if (resource === 'people') {
      if (!id && m === 'POST') return await createPerson(env, request);
      if (id && m === 'GET') return await getPerson(env, id);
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
