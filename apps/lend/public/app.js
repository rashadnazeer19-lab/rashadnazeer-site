// Lend — a private tracker for money lent to friends.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app');
  const sheet = $('#sheet');
  const state = { filter: 'open', query: '', currencies: ['LKR'], person: null, lastCurrency: localStorage.getItem('lend.currency') || 'LKR' };

  // ---------- helpers ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => new Date().toLocaleDateString('en-CA');
  const fmtDate = (s) => s ? new Date(`${s}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const fmtShortDate = (s) => {
    if (!s) return '';
    const d = new Date(`${s}T00:00:00`);
    return d.toLocaleDateString('en-GB', d.getFullYear() === new Date().getFullYear() ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
  };
  const fmtNum = (minor) => {
    const v = minor / 100;
    return v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  };
  const money = (minor, cur) => `${cur} ${fmtNum(minor)}`;
  const moneyHtml = (minor, cur) => `<small>${esc(cur)}</small><span class="num">${fmtNum(minor)}</span>`;
  const toMinor = (str) => {
    const s = String(str || '').replace(/[,\s]/g, '');
    if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
    const n = Math.round(Number(s) * 100);
    return n > 0 ? n : null;
  };
  const initials = (name) => String(name).trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const fmtSize = (b) => b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`;
  const daysUntil = (s) => Math.round((new Date(`${s}T00:00:00`) - new Date(`${today()}T00:00:00`)) / 864e5);

  const I = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    clip: '<path d="m21 11-8.6 8.6a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l8-8"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    in: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    out: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    hand: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1V4.5a1.5 1.5 0 0 1 3 0V10m0 0V5.5a1.5 1.5 0 0 1 3 0V12m0-3.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.6-2.2L3.6 14.5a1.6 1.6 0 0 1 2.4-2.1L7 13.5"/>',
    wa: '<path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-2-1-1 .8a4 4 0 0 1-2.1-2.1l.8-1-1-2z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

  let toastTimer;
  const toast = (msg, bad = false) => {
    const t = $('#toast');
    t.textContent = msg;
    t.className = `show${bad ? ' bad' : ''}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.className = ''; }, 2600);
  };

  async function api(path, opts = {}) {
    const init = { method: opts.method || 'GET', headers: {}, credentials: 'same-origin' };
    if (opts.json !== undefined) { init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(opts.json); }
    if (opts.form) init.body = opts.form;
    const res = await fetch(path, init);
    const type = res.headers.get('Content-Type') || '';
    const data = type.includes('application/json') ? await res.json() : null;
    if (!res.ok) throw new Error((data && data.error) || (res.status === 403 ? 'Your sign-in expired. Reload the page.' : `Request failed (${res.status}).`));
    return data;
  }

  async function uploadFiles(files, loanId, repaymentId, report) {
    let done = 0;
    for (const f of files) {
      report?.(`Uploading ${done + 1} of ${files.length}…`);
      const form = new FormData();
      form.append('file', f);
      form.append('loan_id', loanId);
      if (repaymentId) form.append('repayment_id', repaymentId);
      await api('/api/documents', { method: 'POST', form });
      done++;
    }
  }

  // ---------- router ----------
  const route = () => {
    const m = location.hash.match(/^#\/p\/([\w-]+)/);
    if (m) return renderPerson(m[1]);
    return renderHome();
  };
  window.addEventListener('hashchange', () => { closeSheet(); route(); window.scrollTo(0, 0); });

  const showError = (e) => {
    app.innerHTML = `<div class="empty" style="margin-top:32px"><div class="empty-art">${icon('x')}</div><h2>Couldn't load</h2><p>${esc(e.message)}</p><button class="btn btn-primary" data-act="reload">Try again</button></div>`;
  };

  // ---------- home ----------
  // direction: 'lent' = they owe you, 'borrowed' = you owe them
  const sumBy = (rows, dir) => {
    const out = {};
    for (const t of rows) if (t.direction === dir) {
      const c = (out[t.currency] ||= { principal: 0, paid: 0, out: 0 });
      c.principal += t.principal; c.paid += t.paid; c.out += t.outstanding;
    }
    return out;
  };
  const has = (p, dir) => p.totals.some((t) => t.outstanding > 0 && (!dir || t.direction === dir));
  const netText = (lent, borrowed, them = 'they') => {
    const lines = [];
    for (const cur of Object.keys(lent)) {
      const a = lent[cur].out; const b = borrowed[cur]?.out || 0;
      if (!a || !b) continue;
      const n = a - b;
      lines.push(n > 0 ? `${them === 'they' ? 'Overall you are up' : `Overall ${esc(them)} owes you`} <b class="num">${esc(money(n, cur))}</b>`
        : n < 0 ? `Overall you owe${them === 'they' ? '' : ` ${esc(them)}`} <b class="num">${esc(money(-n, cur))}</b>`
        : `In ${esc(cur)} you are even`);
    }
    return lines.join(' · ');
  };

  async function renderHome() {
    document.title = 'Lend';
    let data;
    try { data = await api('/api/summary'); } catch (e) { return showError(e); }
    state.currencies = data.currencies;
    state.people = data.people;

    const rows = data.people.flatMap((p) => p.totals);
    const lent = sumBy(rows, 'lent');
    const borrowed = sumBy(rows, 'borrowed');
    const owingYou = data.people.filter((p) => has(p, 'lent')).length;
    const youOwe = data.people.filter((p) => has(p, 'borrowed')).length;

    const side = (title, sums, sub, cls, verb) => {
      const curs = Object.entries(sums).sort((a, b) => b[1].out - a[1].out || b[1].principal - a[1].principal);
      const shown = curs.filter(([, c], i) => i === 0 || c.out > 0);
      const amts = shown.length
        ? shown.map(([cur, c], i) => `<div class="hero-amt${i ? ' minor' : ''}">${moneyHtml(c.out, cur)}</div>`).join('')
        : `<div class="hero-amt">${moneyHtml(0, state.lastCurrency)}</div>`;
      const main = curs[0];
      const pct = main && main[1].principal ? Math.round((main[1].paid / main[1].principal) * 100) : 0;
      return `<div class="hero-side ${cls}">
        <p class="eyebrow">${title}</p>
        <div class="hero-amts">${amts}</div>
        <p class="hero-sub">${sub}</p>
        ${main ? `<div class="meter" title="${pct}% repaid"><i style="width:${pct}%"></i></div><p class="hero-mini num">${esc(money(main[1].paid, main[0]))} of ${esc(money(main[1].principal, main[0]))} ${verb}</p>` : ''}
      </div>`;
    };
    const net = netText(lent, borrowed);
    const filters = [['open', 'Open'], ['in', 'Owe me'], ['out', 'I owe'], ['settled', 'Settled']];

    app.innerHTML = `
      <section class="hero" aria-label="Summary">
        <div class="hero-grid">
          ${side('Owed to you', lent, owingYou ? `${plural(owingYou, 'friend')} paying you back` : data.people.length ? 'Nobody owes you right now' : 'Add the first person below', 'in', 'repaid')}
          ${side('You owe', borrowed, youOwe ? `to ${plural(youOwe, 'friend')}` : 'You don’t owe anyone', 'out', 'paid back')}
        </div>
        ${net ? `<p class="hero-net">${net}</p>` : ''}
      </section>

      <div class="toolbar">
        <label class="search"><span class="sr-only">Search people</span>${icon('search')}<input id="q" type="search" placeholder="Search people" value="${esc(state.query)}" autocomplete="off"></label>
        <div class="seg" role="group" aria-label="Show">
          ${filters.map(([k, l]) => `<button type="button" data-filter="${k}" aria-pressed="${state.filter === k}">${l}</button>`).join('')}
        </div>
        <button class="btn btn-primary" data-act="add-person">${icon('plus')}Add person</button>
      </div>
      <div class="list" id="people"></div>
      <p class="foot">Only you can see this page.</p>`;
    drawPeople();
  }

  function drawPeople() {
    const box = $('#people');
    if (!box) return;
    const q = state.query.trim().toLowerCase();
    const f = state.filter;
    const list = (state.people || [])
      .filter((p) => {
        if (q) return p.name.toLowerCase().includes(q) || (p.phone || '').includes(q); // search looks at everyone
        if (f === 'in') return has(p, 'lent');
        if (f === 'out') return has(p, 'borrowed');
        if (f === 'settled') return !has(p) && p.loans > 0;
        return has(p) || p.loans === 0;
      })
      .sort((a, b) => (b.last_activity || b.created_at).localeCompare(a.last_activity || a.created_at));

    if (!state.people.length) {
      box.innerHTML = `<div class="empty"><div class="empty-art">${icon('hand')}</div><h2>No one yet</h2><p>Add a friend, then record money you lent them or borrowed from them, and each repayment as it happens.</p><button class="btn btn-primary" data-act="add-person">${icon('plus')}Add your first person</button></div>`;
      return;
    }
    if (!list.length) {
      const clear = !q && f !== 'settled';
      const msg = q ? `No one matches “${esc(state.query)}”.`
        : f === 'in' ? 'Nobody owes you anything right now.'
        : f === 'out' ? 'You don’t owe anyone right now.'
        : f === 'settled' ? 'No settled loans yet.' : 'No open loans either way.';
      box.innerHTML = `<div class="empty"><div class="empty-art">${icon(clear ? 'check' : 'search')}</div><h2>${clear ? 'All clear' : 'Nothing here'}</h2><p>${msg}</p></div>`;
      return;
    }
    box.innerHTML = list.map((p, i) => {
      const open = p.totals.filter((t) => t.outstanding > 0).sort((a, b) => (a.direction === 'lent' ? -1 : 1) - (b.direction === 'lent' ? -1 : 1));
      const settled = p.loans > 0 && !open.length;
      const dueTag = (dir) => {
        const d = p.next_due?.[dir];
        if (!d) return '';
        const n = daysUntil(d);
        if (n < 0) return `<span class="tag late">${dir === 'lent' ? 'Overdue' : 'You’re late'}</span>`;
        if (n <= 7) return `<span class="tag due">${dir === 'lent' ? 'Due' : 'You pay by'} ${esc(fmtShortDate(d))}</span>`;
        return '';
      };
      const sub = [
        p.loans ? plural(p.open_loans, 'open loan') : 'No loans yet',
        p.last_activity ? `Last activity ${fmtShortDate(p.last_activity)}` : '',
      ].filter(Boolean).map(esc).join(' · ');
      const right = open.length
        ? open.map((t) => `<span class="amt-line ${t.direction}"><b class="num">${esc(money(t.outstanding, t.currency))}</b><span>${t.direction === 'lent' ? 'owes you' : 'you owe'}</span></span>`).join('')
        : settled ? `<span class="tag ok">${icon('check')}Settled</span>` : '';
      return `<a class="person" href="#/p/${esc(p.id)}" style="animation-delay:${Math.min(i, 10) * 30}ms">
        <span class="avatar" aria-hidden="true">${esc(initials(p.name))}</span>
        <span class="person-main">
          <span class="person-name">${esc(p.name)}</span>
          <span class="person-sub">${sub}${dueTag('lent')}${dueTag('borrowed')}</span>
        </span>
        <span class="person-amt">${right}</span>
        <span class="chev">${icon('chev')}</span>
      </a>`;
    }).join('');
  }

  // ---------- person ----------
  async function renderPerson(id) {
    let data;
    try { data = await api(`/api/people/${encodeURIComponent(id)}`); } catch (e) { return showError(e); }
    state.currencies = data.currencies;
    state.person = data;
    const { person, loans } = data;
    const first = person.name.split(' ')[0];
    document.title = `${person.name} · Lend`;

    const rows = loans.map((l) => ({ direction: l.direction, currency: l.currency, principal: l.amount, paid: l.paid, outstanding: l.balance }));
    const lent = sumBy(rows, 'lent');
    const borrowed = sumBy(rows, 'borrowed');
    const open = loans.filter((l) => l.balance > 0).sort((a, b) => a.lent_on.localeCompare(b.lent_on));
    const closed = loans.filter((l) => l.balance <= 0);
    const owedText = Object.entries(lent).filter(([, c]) => c.out > 0).map(([cur, c]) => money(c.out, cur)).join(' and ');
    const phoneDigits = (person.phone || '').replace(/\D/g, '');
    const remind = phoneDigits && owedText
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Hi ${first}, just a friendly reminder about the ${owedText} balance. No rush, thanks!`)}`
      : '';

    const cards = [
      ...Object.entries(lent).filter(([, c]) => c.out > 0).map(([cur, c]) =>
        `<div class="total"><p class="eyebrow">Owes you</p><b class="num">${esc(money(c.out, cur))}</b><span>of ${esc(money(c.principal, cur))} lent · ${esc(money(c.paid, cur))} repaid</span></div>`),
      ...Object.entries(borrowed).filter(([, c]) => c.out > 0).map(([cur, c]) =>
        `<div class="total owe"><p class="eyebrow">You owe</p><b class="num">${esc(money(c.out, cur))}</b><span>of ${esc(money(c.principal, cur))} borrowed · ${esc(money(c.paid, cur))} paid back</span></div>`),
    ];
    if (!cards.length && loans.length) cards.push(`<div class="total settled"><p class="eyebrow">All settled</p><b>Nothing owed</b><span>Every loan with ${esc(first)} is paid back in full</span></div>`);
    const net = netText(lent, borrowed, first);

    app.innerHTML = `
      <a class="back" href="#/">${icon('back')}Everyone</a>
      <div class="phead">
        <span class="avatar lg" aria-hidden="true">${esc(initials(person.name))}</span>
        <div>
          <h1>${esc(person.name)}</h1>
          <div class="phead-meta">
            ${person.phone ? `<a href="tel:${esc(person.phone)}">${esc(person.phone)}</a>` : ''}
            <span>Added ${esc(fmtDate(person.created_at.slice(0, 10)))}</span>
          </div>
        </div>
        <div class="phead-tools">
          <button class="icon-btn" data-act="edit-person" title="Edit" aria-label="Edit ${esc(person.name)}">${icon('edit')}</button>
          <button class="icon-btn" data-act="delete-person" title="Delete" aria-label="Delete ${esc(person.name)}">${icon('trash')}</button>
        </div>
      </div>
      ${person.note ? `<p class="pnote">${esc(person.note)}</p>` : ''}
      ${cards.length ? `<div class="totals">${cards.join('')}</div>` : '<div style="height:20px"></div>'}
      ${net ? `<p class="net">${net}</p>` : ''}
      <div class="btns actions">
        <button class="btn btn-primary" data-act="add-loan" data-dir="lent">${icon('plus')}I lent</button>
        <button class="btn btn-outline" data-act="add-loan" data-dir="borrowed">${icon('plus')}I borrowed</button>
        <button class="btn btn-outline" data-act="add-repayment" ${open.length ? '' : 'disabled'}>${icon('in')}Record repayment</button>
        ${remind ? `<a class="btn btn-ghost" href="${esc(remind)}" target="_blank" rel="noopener">${icon('wa')}Remind</a>` : ''}
      </div>
      ${loans.length ? '' : `<div class="empty"><div class="empty-art">${icon('hand')}</div><h2>No loans yet</h2><p>Record money you lent to ${esc(first)}, or borrowed from them.</p><div class="btns" style="justify-content:center"><button class="btn btn-primary" data-act="add-loan" data-dir="lent">${icon('plus')}I lent</button><button class="btn btn-outline" data-act="add-loan" data-dir="borrowed">${icon('plus')}I borrowed</button></div></div>`}
      ${open.length ? `<div class="section-h"><h2>Open loans</h2><span>${plural(open.length, 'loan')}</span></div>${open.map(loanCard).join('')}` : ''}
      ${closed.length ? `<details class="settled-group"${open.length ? '' : ' open'}><summary>${icon('chev')}Settled loans (${closed.length})</summary>${closed.map(loanCard).join('')}</details>` : ''}
    `;
  }

  function docChip(d) {
    return `<span class="doc">${icon('file')}<a href="/api/documents/${esc(d.id)}" target="_blank" rel="noopener" title="${esc(d.filename)} · ${fmtSize(d.size)}">${esc(d.filename)}</a><button class="x" data-act="delete-doc" data-id="${esc(d.id)}" aria-label="Remove ${esc(d.filename)}">${icon('x')}</button></span>`;
  }

  function loanCard(l) {
    const mine = l.direction === 'borrowed';
    const pct = Math.min(100, Math.round((l.paid / l.amount) * 100));
    const settled = l.balance <= 0;
    const dd = l.due_on ? daysUntil(l.due_on) : null;
    const tags = settled
      ? `<span class="tag ok">${icon('check')}Settled</span>`
      : `<span class="tag${mine ? ' owe' : ''}">${mine ? 'You owe' : 'They owe'} ${esc(money(l.balance, l.currency))}</span>${dd !== null ? (dd < 0 ? `<span class="tag late">${icon('clock')}Overdue ${plural(-dd, 'day')}</span>` : dd <= 7 ? `<span class="tag due">${icon('clock')}${dd === 0 ? 'Due today' : `Due in ${plural(dd, 'day')}`}</span>` : '') : ''}`;
    const loanDocs = l.documents.filter((d) => !d.repayment_id);
    const reps = l.repayments.map((r) => {
      const rd = l.documents.filter((d) => d.repayment_id === r.id);
      return `<li>
        <span class="dot">${icon(mine ? 'out' : 'in')}</span>
        <span class="t-main"><b class="num">${esc(money(r.amount, l.currency))}</b> ${mine ? 'you paid back' : 'received'}${r.note ? `<div class="t-note">${esc(r.note)}</div>` : ''}${rd.length ? `<div class="docs" style="margin-top:6px">${rd.map(docChip).join('')}</div>` : ''}</span>
        <span class="t-date">${esc(fmtShortDate(r.paid_on))}</span>
        <button class="x" data-act="delete-repayment" data-id="${esc(r.id)}" aria-label="Delete this repayment">${icon('trash')}</button>
      </li>`;
    }).join('');
    return `<article class="loan ${l.direction}${settled ? ' is-settled' : ''}" id="loan-${esc(l.id)}">
      <p class="dir">${mine ? 'You borrowed' : 'You lent'}</p>
      <div class="loan-top">
        <div>
          <div class="loan-amt">${moneyHtml(l.amount, l.currency)}</div>
          <div class="loan-meta">${mine ? 'Borrowed' : 'Lent'} ${esc(fmtDate(l.lent_on))}${l.due_on ? ` · Due ${esc(fmtDate(l.due_on))}` : ''}</div>
        </div>
        <div class="loan-tags">${tags}</div>
      </div>
      ${l.reason ? `<p class="loan-reason">“${esc(l.reason)}”</p>` : ''}
      ${l.note ? `<p class="loan-note">${esc(l.note)}</p>` : ''}
      <div class="progress">
        <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Repaid"><i style="width:${pct}%"></i></div>
        <div class="progress-txt"><span><b class="num">${esc(money(l.paid, l.currency))}</b> ${mine ? 'paid back' : 'repaid'}</span><span>${pct}%</span></div>
      </div>
      ${reps ? `<ul class="timeline">${reps}</ul>` : ''}
      ${loanDocs.length ? `<div class="docs">${loanDocs.map(docChip).join('')}</div>` : ''}
      <div class="loan-actions">
        ${settled ? '' : `<button class="btn btn-outline btn-sm" data-act="add-repayment" data-id="${esc(l.id)}">${icon(mine ? 'out' : 'in')}Record payment</button>
        <button class="btn btn-ghost btn-sm" data-act="settle" data-id="${esc(l.id)}">${icon('check')}Paid in full</button>`}
        <button class="btn btn-ghost btn-sm" data-act="attach" data-id="${esc(l.id)}">${icon('clip')}Attach</button>
        <button class="btn btn-ghost btn-sm" data-act="edit-loan" data-id="${esc(l.id)}">${icon('edit')}Edit</button>
        <button class="btn btn-ghost btn-sm" data-act="delete-loan" data-id="${esc(l.id)}">${icon('trash')}Delete</button>
      </div>
    </article>`;
  }

  // ---------- sheet (dialog) ----------
  function openSheet(html, onSubmit) {
    sheet.innerHTML = `<form class="sheet-in" novalidate>${html}</form>`;
    const form = $('form', sheet);
    sheet.showModal();
    const first = form.querySelector('[autofocus]');
    if (first && matchMedia('(min-width: 601px)').matches) first.focus();
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type=submit]');
      const label = btn.innerHTML;
      const errBox = $('.err', form);
      errBox.hidden = true;
      btn.disabled = true;
      try {
        await onSubmit(form, (msg) => { btn.textContent = msg; });
      } catch (err) {
        errBox.textContent = err.message;
        errBox.hidden = false;
        btn.disabled = false;
        btn.innerHTML = label;
      }
    });
    return form;
  }
  function closeSheet() { if (sheet.open) sheet.close(); }
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });

  const head = (title, sub = '') => `<div class="sheet-head"><div><h2 id="sheet-title">${esc(title)}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button type="button" class="icon-btn" data-act="close" aria-label="Close">${icon('x')}</button></div><p class="err" hidden></p>`;
  const foot = (label, cls = 'btn-primary') => `<div class="sheet-foot"><button type="button" class="btn btn-ghost" data-act="close">Cancel</button><button type="submit" class="btn ${cls}">${label}</button></div>`;
  const currencySelect = (value) => `<select class="input" name="currency" aria-label="Currency">${state.currencies.map((c) => `<option${c === value ? ' selected' : ''}>${c}</option>`).join('')}</select>`;
  const fileField = (label = 'Documents', hint = 'Receipts, bank slips, agreements, photos. Up to 15 MB each.') => `
    <div class="field"><span class="lbl">${label} <span class="hint">· optional</span></span>
      <label class="drop">${icon('clip')} <span>Choose files or drop them here</span><input type="file" name="files" multiple accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt,.heic"></label>
      <ul class="files"></ul><span class="hint">${hint}</span>
    </div>`;

  function wireFiles(form) {
    const input = form.querySelector('input[type=file]');
    if (!input) return () => [];
    let picked = [];
    const drop = input.closest('.drop');
    const list = form.querySelector('.files');
    const draw = () => {
      list.innerHTML = picked.map((f, i) => `<li><span>${esc(f.name)} · ${fmtSize(f.size)}</span><button type="button" class="x" data-rm="${i}" aria-label="Remove">${icon('x')}</button></li>`).join('');
    };
    const add = (files) => {
      for (const f of files) {
        if (f.size > 15 * 1024 * 1024) { toast(`${f.name} is over 15 MB`, true); continue; }
        picked.push(f);
      }
      draw();
    };
    input.addEventListener('change', () => { add(input.files); input.value = ''; });
    list.addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { picked.splice(+b.dataset.rm, 1); draw(); } });
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); add(e.dataTransfer.files); });
    return () => picked;
  }

  // person form
  function personSheet(p) {
    openSheet(`${head(p ? 'Edit person' : 'Add person', p ? '' : 'Someone you lent money to or borrowed from.')}
      <div class="field"><label for="f-name">Name</label><input id="f-name" class="input" name="name" required maxlength="80" value="${esc(p?.name)}" autofocus autocomplete="off"></div>
      <div class="field"><label for="f-phone">Phone <span class="hint">· optional, for WhatsApp reminders</span></label><input id="f-phone" class="input" name="phone" type="tel" maxlength="30" value="${esc(p?.phone)}" placeholder="+94 77 123 4567"></div>
      <div class="field"><label for="f-note">Note <span class="hint">· optional</span></label><textarea id="f-note" class="input" name="note" maxlength="1000">${esc(p?.note)}</textarea></div>
      ${foot(p ? 'Save' : 'Add person')}`, async (form) => {
      const body = { name: form.name.value, phone: form.phone.value, note: form.note.value };
      if (!body.name.trim()) throw new Error('Please enter a name.');
      if (p) {
        await api(`/api/people/${p.id}`, { method: 'PATCH', json: body });
        closeSheet(); toast('Saved'); route();
      } else {
        const row = await api('/api/people', { method: 'POST', json: body });
        closeSheet(); toast(`${row.name} added`); location.hash = `#/p/${row.id}`;
      }
    });
  }

  // loan form (lent or borrowed)
  function loanSheet(l, dir = 'lent') {
    const p = state.person.person;
    const first = p.name.split(' ')[0];
    const cur = l?.currency || state.lastCurrency;
    const d0 = l?.direction || dir;
    const titleFor = (d) => l ? 'Edit loan' : d === 'lent' ? `Lent to ${first}` : `Borrowed from ${first}`;
    const form = openSheet(`${head(titleFor(d0), l ? '' : 'Record money that changed hands.')}
      <div class="field"><span class="lbl">Which way?</span>
        <div class="seg seg-full" role="radiogroup" aria-label="Which way">
          <label><input type="radio" name="direction" value="lent"${d0 === 'lent' ? ' checked' : ''}><span>I lent to ${esc(first)}</span></label>
          <label><input type="radio" name="direction" value="borrowed"${d0 === 'borrowed' ? ' checked' : ''}><span>I borrowed from ${esc(first)}</span></label>
        </div>
      </div>
      <div class="field"><label for="f-amt">Amount</label>
        <div class="money">${currencySelect(cur)}<input id="f-amt" class="input big num" name="amount" inputmode="decimal" placeholder="0" value="${l ? fmtNum(l.amount) : ''}" autofocus autocomplete="off"></div>
      </div>
      <div class="row">
        <div class="field"><label for="f-lent" id="lbl-date">${d0 === 'lent' ? 'Date lent' : 'Date borrowed'}</label><input id="f-lent" class="input" type="date" name="lent_on" value="${esc(l?.lent_on || today())}" max="${today()}"></div>
        <div class="field"><label for="f-due">Due by <span class="hint">· optional</span></label><input id="f-due" class="input" type="date" name="due_on" value="${esc(l?.due_on || '')}"></div>
      </div>
      <div class="field"><label for="f-reason">Reason <span class="hint">· optional</span></label><input id="f-reason" class="input" name="reason" maxlength="200" value="${esc(l?.reason)}" placeholder="e.g. Hospital bill, car repair"></div>
      <div class="field"><label for="f-note">Note <span class="hint">· optional</span></label><textarea id="f-note" class="input" name="note" maxlength="2000" placeholder="Anything agreed, e.g. 10,000 a month">${esc(l?.note)}</textarea></div>
      ${l ? '' : fileField()}
      ${foot(l ? 'Save' : 'Save loan')}`, async (f, report) => {
      const amount = toMinor(f.amount.value);
      if (!amount) throw new Error('Enter an amount, e.g. 25000 or 25,000.50');
      const direction = f.querySelector('input[name=direction]:checked').value;
      const body = { direction, amount, currency: f.currency.value, lent_on: f.lent_on.value, due_on: f.due_on.value || null, reason: f.reason.value, note: f.note.value };
      state.lastCurrency = body.currency; localStorage.setItem('lend.currency', body.currency);
      if (l) {
        await api(`/api/loans/${l.id}`, { method: 'PATCH', json: body });
        closeSheet(); toast('Loan updated');
      } else {
        const row = await api('/api/loans', { method: 'POST', json: { ...body, person_id: p.id } });
        const files = getFiles();
        if (files.length) {
          try { await uploadFiles(files, row.id, null, report); } catch (e) { closeSheet(); toast(`Loan saved, but a file failed: ${e.message}`, true); return route(); }
        }
        closeSheet(); toast(`${money(amount, body.currency)} ${direction === 'lent' ? 'lent' : 'borrowed'} recorded`);
      }
      route();
    });
    const getFiles = wireFiles(form);
    form.addEventListener('change', (e) => {
      if (e.target.name !== 'direction') return;
      const d = e.target.value;
      $('#sheet-title', form).textContent = titleFor(d);
      $('#lbl-date', form).textContent = d === 'lent' ? 'Date lent' : 'Date borrowed';
    });
  }

  // repayment form (money coming back to you, or you paying back)
  function repaymentSheet(loanId) {
    const loans = state.person.loans.filter((l) => l.balance > 0).sort((a, b) => a.lent_on.localeCompare(b.lent_on));
    if (!loans.length) return;
    const sel = loans.find((l) => l.id === loanId) || loans[0];
    const name = state.person.person.name;
    const opt = (l) => `<option value="${esc(l.id)}"${l.id === sel.id ? ' selected' : ''}>${l.direction === 'lent' ? 'Lent' : 'Borrowed'} ${esc(money(l.amount, l.currency))} · ${esc(fmtShortDate(l.lent_on))}${l.reason ? ` · ${esc(l.reason.slice(0, 30))}` : ''} — ${esc(money(l.balance, l.currency))} left</option>`;
    const form = openSheet(`${head('Record repayment', `With ${esc(name)}`)}
      ${loans.length > 1 ? `<div class="field"><label for="f-loan">Towards</label><select id="f-loan" class="input" name="loan_id">${loans.map(opt).join('')}</select></div>` : `<input type="hidden" name="loan_id" value="${esc(sel.id)}">`}
      <div class="field"><label for="f-amt" id="lbl-amt">Amount</label>
        <div class="money"><input class="input" id="f-cur" value="${esc(sel.currency)}" disabled aria-label="Currency"><input id="f-amt" class="input big num" name="amount" inputmode="decimal" placeholder="0" autofocus autocomplete="off"></div>
        <div class="quick" id="quick"></div>
      </div>
      <div class="field"><label for="f-paid" id="lbl-paid">Date</label><input id="f-paid" class="input" type="date" name="paid_on" value="${today()}" max="${today()}"></div>
      <div class="field"><label for="f-note">Note <span class="hint">· optional</span></label><input id="f-note" class="input" name="note" maxlength="1000" placeholder="e.g. Bank transfer, 2nd instalment"></div>
      ${fileField('Receipt', 'A bank slip or screenshot. Up to 15 MB each.')}
      ${foot('Save repayment')}`, async (f, report) => {
      const loan = loans.find((l) => l.id === f.loan_id.value);
      const amount = toMinor(f.amount.value);
      if (!amount) throw new Error('Enter the amount.');
      if (amount > loan.balance) throw new Error(`That is more than the ${money(loan.balance, loan.currency)} left on this loan.`);
      const row = await api('/api/repayments', { method: 'POST', json: { loan_id: loan.id, amount, paid_on: f.paid_on.value, note: f.note.value } });
      const files = getFiles();
      if (files.length) {
        try { await uploadFiles(files, loan.id, row.id, report); } catch (e) { closeSheet(); toast(`Saved, but a file failed: ${e.message}`, true); return route(); }
      }
      closeSheet();
      toast(amount === loan.balance ? 'Loan fully repaid' : `${money(amount, loan.currency)} recorded`);
      route();
    });
    const getFiles = wireFiles(form);
    const sync = () => {
      const loan = loans.find((l) => l.id === form.loan_id.value);
      const mine = loan.direction === 'borrowed';
      $('#f-cur', form).value = loan.currency;
      $('#lbl-amt', form).textContent = mine ? 'Amount you paid back' : 'Amount received';
      $('#lbl-paid', form).textContent = mine ? 'Date paid' : 'Date received';
      const opts = [[loan.balance, 'Full balance']];
      if (loan.balance >= 200) opts.push([Math.round(loan.balance / 2), 'Half']);
      $('#quick', form).innerHTML = opts.map(([v, lbl]) => `<button type="button" data-v="${v}">${lbl} · ${esc(fmtNum(v))}</button>`).join('');
    };
    sync();
    form.loan_id.addEventListener?.('change', sync);
    $('#quick', form).addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) form.amount.value = fmtNum(+b.dataset.v); });
  }

  // attach files to an existing loan
  function attachSheet(loanId) {
    const form = openSheet(`${head('Attach documents', 'Agreements, receipts, photos.')}${fileField('Files', 'Up to 15 MB each.')}${foot('Upload')}`, async (f, report) => {
      const files = getFiles();
      if (!files.length) throw new Error('Choose at least one file.');
      await uploadFiles(files, loanId, null, report);
      closeSheet(); toast(files.length === 1 ? 'File attached' : `${files.length} files attached`); route();
    });
    const getFiles = wireFiles(form);
  }

  function confirmSheet({ title, text, label, cls = 'btn-danger', action }) {
    openSheet(`${head(title)}<p style="color:var(--body);margin:-4px 0 18px">${text}</p>${foot(label, cls)}`, async () => { await action(); closeSheet(); });
  }

  // ---------- events ----------
  document.addEventListener('click', (e) => {
    const f = e.target.closest('[data-filter]');
    if (f) { state.filter = f.dataset.filter; document.querySelectorAll('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b === f))); drawPeople(); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const id = a.dataset.id;
    const P = state.person;
    const loan = id && P ? P.loans.find((l) => l.id === id) : null;
    switch (a.dataset.act) {
      case 'close': closeSheet(); break;
      case 'reload': route(); break;
      case 'add-person': personSheet(); break;
      case 'edit-person': personSheet(P.person); break;
      case 'delete-person':
        confirmSheet({
          title: `Delete ${P.person.name}?`,
          text: `This removes ${esc(P.person.name)} with ${plural(P.loans.length, 'loan')}, every repayment and every attached file. It can't be undone.`,
          label: 'Delete everything',
          action: async () => { await api(`/api/people/${P.person.id}`, { method: 'DELETE' }); toast('Deleted'); location.hash = '#/'; },
        });
        break;
      case 'add-loan': loanSheet(null, a.dataset.dir); break;
      case 'edit-loan': loanSheet(loan); break;
      case 'delete-loan':
        confirmSheet({
          title: 'Delete this loan?',
          text: `${esc(money(loan.amount, loan.currency))} lent on ${esc(fmtDate(loan.lent_on))}, with ${plural(loan.repayments.length, 'repayment')} and ${plural(loan.documents.length, 'file')}. It can't be undone.`,
          label: 'Delete loan',
          action: async () => { await api(`/api/loans/${loan.id}`, { method: 'DELETE' }); toast('Loan deleted'); route(); },
        });
        break;
      case 'add-repayment': repaymentSheet(id); break;
      case 'settle':
        confirmSheet({
          title: 'Mark as paid in full?',
          text: `This records <b>${esc(money(loan.balance, loan.currency))}</b> ${loan.direction === 'borrowed' ? 'paid back by you' : 'received'} today and closes the loan.`,
          label: 'Yes, fully paid',
          cls: 'btn-primary',
          action: async () => { await api('/api/repayments', { method: 'POST', json: { loan_id: loan.id, amount: loan.balance, paid_on: today(), note: 'Settled in full' } }); toast('Loan fully repaid'); route(); },
        });
        break;
      case 'attach': attachSheet(id); break;
      case 'delete-repayment': {
        const r = P.loans.flatMap((l) => l.repayments.map((x) => ({ ...x, currency: l.currency }))).find((x) => x.id === id);
        confirmSheet({
          title: 'Delete this repayment?',
          text: `${esc(money(r.amount, r.currency))} received ${esc(fmtDate(r.paid_on))}. The amount goes back onto the balance.`,
          label: 'Delete repayment',
          action: async () => { await api(`/api/repayments/${id}`, { method: 'DELETE' }); toast('Repayment deleted'); route(); },
        });
        break;
      }
      case 'delete-doc': {
        const d = P.loans.flatMap((l) => l.documents).find((x) => x.id === id);
        confirmSheet({
          title: 'Remove this file?',
          text: `${esc(d.filename)} will be deleted.`,
          label: 'Remove file',
          action: async () => { await api(`/api/documents/${id}`, { method: 'DELETE' }); toast('File removed'); route(); },
        });
        break;
      }
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'q') { state.query = e.target.value; drawPeople(); }
  });

  // ---------- install as an app ----------
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' }).catch(() => {});
  const installBtn = $('#install');
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; if (!standalone) installBtn.hidden = false; });
  window.addEventListener('appinstalled', () => { installBtn.hidden = true; deferredPrompt = null; toast('Lend is on your home screen'); });
  if (isIOS && !standalone) installBtn.hidden = false;
  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      await deferredPrompt.userChoice.catch(() => {});
      deferredPrompt = null;
      installBtn.hidden = true;
      return;
    }
    openSheet(`${head('Add Lend to your home screen')}
      <ol class="ios-steps">
        <li>Tap the <b>Share</b> button in Safari (the square with an arrow).</li>
        <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
        <li>Tap <b>Add</b>. Lend opens full-screen from its own icon.</li>
      </ol>
      <div class="sheet-foot"><button type="button" class="btn btn-primary" data-act="close">Got it</button></div>`, async () => {});
  });

  route();
})();
