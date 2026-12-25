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
    repeat: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

  // ---------- months ('YYYY-MM') ----------
  const thisMonth = () => today().slice(0, 7);
  const addMonths = (m, n) => {
    const [y, mo] = m.split('-').map(Number);
    const i = y * 12 + mo - 1 + n;
    return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
  };
  const monthRange = (from, to) => { const out = []; for (let m = from; m <= to; m = addMonths(m, 1)) out.push(m); return out; };
  const monthName = (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const shortMonth = (m) => new Date(`${m}-01T00:00:00`).toLocaleDateString('en-GB', m.slice(0, 4) === today().slice(0, 4) ? { month: 'long' } : { month: 'short', year: 'numeric' });
  const dueDate = (m, day) => { const [y, mo] = m.split('-').map(Number); return `${m}-${String(Math.min(day, new Date(y, mo, 0).getDate())).padStart(2, '0')}`; };
  const ordinal = (n) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;
  const dueDayText = (d) => (d === 31 ? 'the last day of the month' : `the ${ordinal(d)}`);
  const joinAnd = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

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
      const c = (out[t.currency] ||= { principal: 0, paid: 0, out: 0, monthly: 0 });
      c.principal += t.principal; c.paid += t.paid; c.out += t.outstanding; c.monthly += t.monthly || 0;
    }
    return out;
  };
  // Loan totals plus whatever is owed right now on monthly payments (kept apart in `monthly`).
  const withMonthly = (totals, plans) => {
    const rows = totals.map((t) => ({ ...t }));
    for (const pl of plans) {
      if (pl.owed <= 0) continue;
      let t = rows.find((r) => r.direction === pl.direction && r.currency === pl.currency);
      if (!t) rows.push(t = { direction: pl.direction, currency: pl.currency, principal: 0, paid: 0, outstanding: 0 });
      t.outstanding += pl.owed; t.monthly = (t.monthly || 0) + pl.owed;
    }
    return rows;
  };
  const isLive = (pl) => pl.state !== 'ended' || pl.owed > 0;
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
    try { data = await api(`/api/summary?today=${today()}`); } catch (e) { return showError(e); }
    state.currencies = data.currencies;
    state.plans = data.plans;
    state.people = data.people.map((p) => {
      const plans = data.plans.filter((pl) => pl.person_id === p.id);
      const next_due = { ...p.next_due };
      let last = p.last_activity;
      for (const pl of plans) {
        if (pl.next_due && (!next_due[pl.direction] || pl.next_due < next_due[pl.direction])) next_due[pl.direction] = pl.next_due;
        if (pl.last_paid > last) last = pl.last_paid;
      }
      return { ...p, plans, next_due, last_activity: last, totals: withMonthly(p.totals, plans) };
    });

    const rows = state.people.flatMap((p) => p.totals);
    const lent = sumBy(rows, 'lent');
    const borrowed = sumBy(rows, 'borrowed');
    const owingYou = state.people.filter((p) => has(p, 'lent')).length;
    const youOwe = state.people.filter((p) => has(p, 'borrowed')).length;

    const side = (title, sums, sub, cls, verb) => {
      const curs = Object.entries(sums).sort((a, b) => b[1].out - a[1].out || b[1].principal - a[1].principal);
      const shown = curs.filter(([, c], i) => i === 0 || c.out > 0);
      const amts = shown.length
        ? shown.map(([cur, c], i) => `<div class="hero-amt${i ? ' minor' : ''}">${moneyHtml(c.out, cur)}</div>`).join('')
        : `<div class="hero-amt">${moneyHtml(0, state.lastCurrency)}</div>`;
      const main = curs[0];
      const monthly = curs.filter(([, c]) => c.monthly > 0).map(([cur, c]) => money(c.monthly, cur)).join(' and ');
      const pct = main && main[1].principal ? Math.round((main[1].paid / main[1].principal) * 100) : 0;
      return `<div class="hero-side ${cls}">
        <p class="eyebrow">${title}</p>
        <div class="hero-amts">${amts}</div>
        <p class="hero-sub">${sub}</p>
        ${monthly ? `<p class="hero-mini num">Includes ${esc(monthly)} of monthly payments</p>` : ''}
        ${main?.[1].principal ? `<div class="meter" title="${pct}% repaid"><i style="width:${pct}%"></i></div><p class="hero-mini num">${esc(money(main[1].paid, main[0]))} of ${esc(money(main[1].principal, main[0]))} ${verb}</p>` : ''}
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

      <div id="month"></div>

      <div class="toolbar">
        <label class="search"><span class="sr-only">Search people</span>${icon('search')}<input id="q" type="search" placeholder="Search people" value="${esc(state.query)}" autocomplete="off"></label>
        <div class="seg" role="group" aria-label="Show">
          ${filters.map(([k, l]) => `<button type="button" data-filter="${k}" aria-pressed="${state.filter === k}">${l}</button>`).join('')}
        </div>
        <button class="btn btn-primary" data-act="add-person">${icon('plus')}Add person</button>
      </div>
      <div class="list" id="people"></div>
      <p class="foot">Only you can see this page.</p>`;
    drawMonth();
    drawPeople();
  }

  // This month across everyone, with arrows to look at other months.
  const monthTag = (m, cur) => m.balance <= 0 ? `<span class="tag ok">${icon('check')}${m.upcoming ? 'Paid early' : 'Paid'}</span>`
    : `${m.paid ? `<span class="tag due">Part-paid · ${esc(money(m.balance, cur))} left</span>` : ''}${m.late ? `<span class="tag late">${icon('clock')}Overdue · was due ${esc(fmtShortDate(m.due_on))}</span>` : m.paid ? '' : `<span class="tag${m.upcoming ? '' : ' due'}">Due ${esc(fmtShortDate(m.due_on))}</span>`}`;

  function drawMonth() {
    const box = $('#month');
    if (!box) return;
    const plans = state.plans || [];
    if (!plans.length) { box.innerHTML = ''; return; }
    const now = thisMonth();
    const min = plans.reduce((a, pl) => (pl.start_month < a ? pl.start_month : a), now);
    const max = addMonths(now, 12);
    const sel = state.month >= min && state.month <= max ? state.month : now;
    const people = new Map(state.people.map((p) => [p.id, p]));
    const rows = plans.map((pl) => ({ pl, m: pl.months.find((m) => m.month === sel) })).filter((r) => r.m)
      .sort((a, b) => (a.m.balance <= 0) - (b.m.balance <= 0) || a.m.due_on.localeCompare(b.m.due_on));
    const sums = {};
    for (const { pl, m } of rows) {
      const t = (sums[`${pl.direction} ${pl.currency}`] ||= { dir: pl.direction, cur: pl.currency, amount: 0, paid: 0 });
      t.amount += m.amount; t.paid += m.paid;
    }
    const lines = Object.values(sums).sort((a, b) => b.dir.localeCompare(a.dir))
      .map((t) => `<b class="num">${esc(money(t.paid, t.cur))}</b> of ${esc(money(t.amount, t.cur))} ${t.dir === 'lent' ? 'received' : 'paid by you'}`);
    box.innerHTML = `<section class="month" aria-label="Monthly payments">
      <div class="month-head">
        <div><p class="eyebrow">Monthly payments</p><h2>${esc(monthName(sel))}</h2></div>
        <div class="month-nav">
          ${sel === now ? '' : '<button class="btn btn-ghost btn-sm" data-month="">This month</button>'}
          <button class="icon-btn flip" data-month="${addMonths(sel, -1)}" aria-label="Previous month"${sel <= min ? ' disabled' : ''}>${icon('chev')}</button>
          <button class="icon-btn" data-month="${addMonths(sel, 1)}" aria-label="Next month"${sel >= max ? ' disabled' : ''}>${icon('chev')}</button>
        </div>
      </div>
      ${lines.length ? `<p class="month-sum">${lines.join('<br>')}</p>` : `<p class="month-sum">Nothing due in ${esc(monthName(sel))}.</p>`}
      <ul>${rows.map(({ pl, m }) => {
        const p = people.get(pl.person_id);
        const older = sel === now ? pl.months.filter((x) => x.month < sel && x.balance > 0) : [];
        return `<li class="${pl.direction}">
          <a href="#/p/${esc(pl.person_id)}"><span class="person-name">${esc(p?.name)}</span><span class="person-sub">${pl.direction === 'borrowed' ? 'You pay · ' : ''}${esc(pl.title)}</span>
            <span class="month-tags">${monthTag(m, pl.currency)}${older.length ? `<span class="tag late">${plural(older.length, 'earlier month')} unpaid</span>` : ''}</span></a>
          <b class="num">${esc(money(m.amount, pl.currency))}</b>
          ${m.balance > 0 ? `<button class="tick" data-act="plan-paid" data-id="${esc(pl.id)}" data-m="${m.month}" aria-label="Mark ${esc(p?.name)}, ${esc(monthName(m.month))} as paid" title="Mark as paid">${icon('check')}</button>` : `<span class="tick done" aria-hidden="true">${icon('check')}</span>`}
        </li>`;
      }).join('')}</ul>
    </section>`;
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
        const live = p.plans.some(isLive);
        if (f === 'settled') return !has(p) && !live && p.loans + p.plans.length > 0;
        return has(p) || live || p.loans + p.plans.length === 0;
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
      const live = p.plans.filter(isLive).length;
      const settled = p.loans + p.plans.length > 0 && !open.length;
      const dueTag = (dir) => {
        const d = p.next_due?.[dir];
        if (!d) return '';
        const n = daysUntil(d);
        if (n < 0) return `<span class="tag late">${dir === 'lent' ? 'Overdue' : 'You’re late'}</span>`;
        if (n <= 7) return `<span class="tag due">${dir === 'lent' ? 'Due' : 'You pay by'} ${esc(fmtShortDate(d))}</span>`;
        return '';
      };
      const sub = [
        p.loans ? plural(p.open_loans, 'open loan') : p.plans.length ? '' : 'No loans yet',
        live ? `${live} monthly` : '',
        p.last_activity ? `Last activity ${fmtShortDate(p.last_activity)}` : '',
      ].filter(Boolean).map(esc).join(' · ');
      const right = open.length
        ? open.map((t) => `<span class="amt-line ${t.direction}"><b class="num">${esc(money(t.outstanding, t.currency))}</b><span>${t.direction === 'lent' ? 'owes you' : 'you owe'}</span></span>`).join('')
        : settled ? `<span class="tag ok">${icon('check')}${live ? 'Up to date' : 'Settled'}</span>` : '';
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
    try { data = await api(`/api/people/${encodeURIComponent(id)}?today=${today()}`); } catch (e) { return showError(e); }
    state.currencies = data.currencies;
    state.person = data;
    state.plans = data.plans;
    const { person, loans, plans } = data;
    const first = person.name.split(' ')[0];
    document.title = `${person.name} · Lend`;

    const rows = withMonthly(loans.map((l) => ({ direction: l.direction, currency: l.currency, principal: l.amount, paid: l.paid, outstanding: l.balance })), plans);
    const lent = sumBy(rows, 'lent');
    const borrowed = sumBy(rows, 'borrowed');
    const open = loans.filter((l) => l.balance > 0).sort((a, b) => a.lent_on.localeCompare(b.lent_on));
    const closed = loans.filter((l) => l.balance <= 0);
    const owedText = Object.entries(lent).filter(([, c]) => c.out > 0).map(([cur, c]) => money(c.out, cur)).join(' and ');
    const phoneDigits = (person.phone || '').replace(/\D/g, '');
    const remind = phoneDigits && owedText
      ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(`Hi ${first}, just a friendly reminder about the ${owedText} balance. No rush, thanks!`)}`
      : '';

    const livePlans = plans.filter(isLive);
    const oldPlans = plans.filter((pl) => !isLive(pl));
    const under = (c, cur, lentWord, paidWord) => [
      c.principal ? `of ${money(c.principal, cur)} ${lentWord} · ${money(c.paid, cur)} ${paidWord}` : '',
      c.monthly ? (c.principal ? `includes ${money(c.monthly, cur)} monthly` : 'Monthly payments due now') : '',
    ].filter(Boolean).map(esc).join(' · ');
    const cards = [
      ...Object.entries(lent).filter(([, c]) => c.out > 0).map(([cur, c]) =>
        `<div class="total"><p class="eyebrow">Owes you</p><b class="num">${esc(money(c.out, cur))}</b><span>${under(c, cur, 'lent', 'repaid')}</span></div>`),
      ...Object.entries(borrowed).filter(([, c]) => c.out > 0).map(([cur, c]) =>
        `<div class="total owe"><p class="eyebrow">You owe</p><b class="num">${esc(money(c.out, cur))}</b><span>${under(c, cur, 'borrowed', 'paid back')}</span></div>`),
    ];
    if (!cards.length && loans.length) cards.push(`<div class="total settled"><p class="eyebrow">All settled</p><b>Nothing owed</b><span>Every loan with ${esc(first)} is paid back in full</span></div>`);
    if (!cards.length && plans.length) cards.push(`<div class="total settled"><p class="eyebrow">Up to date</p><b>Nothing owed</b><span>No monthly payment is waiting</span></div>`);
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
        <button class="btn btn-outline" data-act="add-plan">${icon('repeat')}Monthly payment</button>
        <button class="btn btn-outline" data-act="add-repayment" ${open.length ? '' : 'disabled'}>${icon('in')}Record repayment</button>
        ${remind ? `<a class="btn btn-ghost" href="${esc(remind)}" target="_blank" rel="noopener">${icon('wa')}Remind</a>` : ''}
      </div>
      ${livePlans.length ? `<div class="section-h"><h2>Monthly payments</h2><span>${livePlans.length > 1 ? livePlans.length : ''}</span></div>${livePlans.map(planCard).join('')}` : ''}
      ${loans.length || plans.length ? '' : `<div class="empty"><div class="empty-art">${icon('hand')}</div><h2>No loans yet</h2><p>Record money you lent to ${esc(first)}, or borrowed from them. For an amount that repeats, like a share of your credit card, use Monthly payment.</p><div class="btns" style="justify-content:center"><button class="btn btn-primary" data-act="add-loan" data-dir="lent">${icon('plus')}I lent</button><button class="btn btn-outline" data-act="add-loan" data-dir="borrowed">${icon('plus')}I borrowed</button></div></div>`}
      ${open.length ? `<div class="section-h"><h2>Open loans</h2><span>${plural(open.length, 'loan')}</span></div>${open.map(loanCard).join('')}` : ''}
      ${closed.length ? `<details class="settled-group"${open.length ? '' : ' open'}><summary>${icon('chev')}Settled loans (${closed.length})</summary>${closed.map(loanCard).join('')}</details>` : ''}
      ${oldPlans.length ? `<details class="settled-group"><summary>${icon('chev')}Ended monthly payments (${oldPlans.length})</summary>${oldPlans.map(planCard).join('')}</details>` : ''}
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

  // ---------- monthly payment card ----------
  const lastPaidMonth = (pl) => pl.months.filter((m) => m.paid > 0).map((m) => m.month).pop() || '';

  function planCard(pl) {
    const mine = pl.direction === 'borrowed';
    const now = thisMonth();
    const shown = pl.months.filter((m) => (m.upcoming ? m.paid > 0 : m.balance > 0 || m.month === now)).reverse();
    const older = [...pl.months.filter((m) => !m.upcoming && !shown.includes(m)), ...pl.skipped.map((month) => ({ month, skipped: true }))]
      .sort((a, b) => b.month.localeCompare(a.month));
    const row = (m) => {
      if (m.skipped) return `<li><span class="dot off">${icon('pause')}</span><span class="t-main">${esc(shortMonth(m.month))}</span><span class="t-date">Paused</span></li>`;
      return `<li>
        <span class="dot${m.balance > 0 ? (m.late ? ' bad' : ' wait') : ''}">${icon(m.balance > 0 ? 'clock' : 'check')}</span>
        <span class="t-main"><b>${esc(shortMonth(m.month))}</b> <span class="num nowrap">${esc(money(m.amount, pl.currency))}</span>
          <span class="month-tags">${monthTag(m, pl.currency)}</span>
          ${m.payments.map((p) => `<span class="pay-line"><span><b class="num">${esc(money(p.amount, pl.currency))}</b> ${mine ? 'you paid' : 'received'} ${esc(fmtShortDate(p.paid_on))}${p.note ? ` · ${esc(p.note)}` : ''}</span><button class="x" data-act="delete-plan-payment" data-id="${esc(p.id)}" aria-label="Delete this payment">${icon('trash')}</button></span>`).join('')}
        </span>
        ${m.balance > 0 ? `<button class="btn btn-outline btn-sm" data-act="plan-paid" data-id="${esc(pl.id)}" data-m="${m.month}">Mark paid</button>` : ''}
      </li>`;
    };
    const paidCount = pl.months.filter((m) => m.balance <= 0).length;
    const length = pl.end_month ? `${plural(paidCount, 'month')} paid · Last month ${shortMonth(pl.last_month || pl.end_month)}` : pl.payment_count ? `${paidCount} of ${pl.payment_count} months paid` : 'Until you stop it';
    const tags = [
      pl.owed > 0 ? `<span class="tag${mine ? ' owe' : ''}">${mine ? 'You owe' : 'They owe'} ${esc(money(pl.owed, pl.currency))}</span>` : '',
      pl.late_months ? `<span class="tag late">${icon('clock')}${plural(pl.late_months, 'month')} overdue</span>` : '',
      pl.state === 'paused' ? `<span class="tag">${icon('pause')}Paused</span>` : pl.state === 'ended' ? '<span class="tag">Ended</span>'
        : pl.state === 'upcoming' ? `<span class="tag">Starts ${esc(shortMonth(pl.start_month))}</span>` : !pl.owed ? `<span class="tag ok">${icon('check')}Up to date</span>` : '',
    ].join('');
    const info = [
      pl.next_change && pl.state !== 'ended' ? `Changes to ${money(pl.next_change.amount, pl.currency)}, due on ${dueDayText(pl.next_change.due_day)}, from ${monthName(pl.next_change.from_month)}.` : '',
      pl.state === 'paused' && pl.pause?.to_month ? `Starts again in ${monthName(addMonths(pl.pause.to_month, 1))}.` : '',
      pl.state !== 'paused' && pl.state !== 'ended' && pl.pause ? `Pauses from ${monthName(pl.pause.from_month)}.` : '',
      !pl.owed && pl.next_due && pl.state !== 'paused' ? `Next one is due ${fmtDate(pl.next_due)}.` : '',
    ].filter(Boolean).join(' ');
    const p = state.person.person;
    const phone = (p.phone || '').replace(/\D/g, '');
    const owedMonths = pl.months.filter((m) => !m.upcoming && m.balance > 0).map((m) => shortMonth(m.month));
    const remind = !mine && phone && pl.owed
      ? `https://wa.me/${phone}?text=${encodeURIComponent(`Hi ${p.name.split(' ')[0]}, just a friendly reminder about ${money(pl.owed, pl.currency)} for ${pl.title} (${joinAnd(owedMonths)}). Thanks!`)}` : '';
    const ended = pl.state === 'ended';
    const id = `data-id="${esc(pl.id)}"`;
    return `<article class="loan plan ${pl.direction}${isLive(pl) ? '' : ' is-settled'}" id="plan-${esc(pl.id)}">
      <p class="dir">${mine ? 'You pay every month' : 'They pay you every month'}</p>
      <div class="loan-top">
        <div>
          <h3>${esc(pl.title)}</h3>
          <div class="loan-amt">${moneyHtml(pl.current.amount, pl.currency)}<span class="per"> a month</span></div>
          <div class="loan-meta">Due on ${esc(dueDayText(pl.current.due_day))} · ${esc(length)}</div>
        </div>
        <div class="loan-tags">${tags}</div>
      </div>
      ${pl.note ? `<p class="loan-note">${esc(pl.note)}</p>` : ''}
      ${info ? `<p class="loan-note">${esc(info)}</p>` : ''}
      ${shown.length ? `<ul class="timeline">${shown.map(row).join('')}</ul>` : ''}
      ${older.length ? `<details class="settled-group"><summary>${icon('chev')}Earlier months (${older.length})</summary><ul class="timeline">${older.map(row).join('')}</ul></details>` : ''}
      <div class="loan-actions">
        ${pl.months.some((m) => m.balance > 0) ? `<button class="btn btn-outline btn-sm" data-act="plan-pay" ${id}>${icon(mine ? 'out' : 'in')}Record payment</button>` : ''}
        ${remind ? `<a class="btn btn-ghost btn-sm" href="${esc(remind)}" target="_blank" rel="noopener">${icon('wa')}Remind</a>` : ''}
        <button class="btn btn-ghost btn-sm" data-act="edit-plan" ${id}>${icon('edit')}Edit</button>
        ${ended ? (pl.end_month ? `<button class="btn btn-ghost btn-sm" data-act="resume-plan" ${id}>${icon('play')}Start again</button>` : '')
          : `${pl.pause ? `<button class="btn btn-ghost btn-sm" data-act="resume-plan" ${id}>${icon('play')}Resume</button>` : `<button class="btn btn-ghost btn-sm" data-act="pause-plan" ${id}>${icon('pause')}Pause</button>`}
        <button class="btn btn-ghost btn-sm" data-act="end-plan" ${id}>${icon('stop')}End</button>`}
        <button class="btn btn-ghost btn-sm" data-act="delete-plan" ${id}>${icon('trash')}Delete</button>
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

  // ---------- monthly payment forms ----------
  const monthOptions = (months, sel) => months.map((m) => `<option value="${m}"${m === sel ? ' selected' : ''}>${esc(monthName(m))}</option>`).join('');

  function planSheet(pl) {
    const first = state.person.person.name.split(' ')[0];
    const now = thisMonth();
    const paidAny = pl?.months.some((m) => m.paid > 0);
    const cur = pl?.currency || state.lastCurrency;
    const dir = pl?.direction || 'lent';
    const day0 = pl?.current.due_day || +today().slice(8);
    const start0 = pl?.start_month || now;
    const thisOne = pl?.months.find((m) => m.month === now);
    const fromMonths = pl ? monthRange(start0 > now ? start0 : now, addMonths(start0 > now ? start0 : now, 12)) : [];
    const from0 = thisOne?.paid ? addMonths(now, 1) : fromMonths[0];
    const fixed = !!pl?.payment_count;
    const form = openSheet(`${head(pl ? 'Edit monthly payment' : 'Monthly payment', pl ? '' : `An amount that repeats every month with ${esc(first)}.`)}
      ${paidAny ? '' : `<div class="field"><span class="lbl">Which way?</span>
        <div class="seg seg-full" role="radiogroup" aria-label="Which way">
          <label><input type="radio" name="direction" value="lent"${dir === 'lent' ? ' checked' : ''}><span>${esc(first)} pays me</span></label>
          <label><input type="radio" name="direction" value="borrowed"${dir === 'borrowed' ? ' checked' : ''}><span>I pay ${esc(first)}</span></label>
        </div>
      </div>`}
      <div class="field"><label for="f-title">What is it for?</label><input id="f-title" class="input" name="title" maxlength="80" value="${esc(pl?.title)}" placeholder="e.g. Credit card share" autofocus autocomplete="off"></div>
      <div class="field"><label for="f-amt">Amount each month</label>
        <div class="money">${paidAny ? `<input class="input" value="${esc(cur)}" disabled aria-label="Currency">` : currencySelect(cur)}<input id="f-amt" class="input big num" name="amount" inputmode="decimal" placeholder="0" value="${pl ? fmtNum(pl.current.amount) : ''}" autocomplete="off"></div>
      </div>
      <div class="row">
        <div class="field"><label for="f-day">Due on</label><select id="f-day" class="input" name="due_day">${Array.from({ length: 31 }, (_, i) => `<option value="${i + 1}"${i + 1 === day0 ? ' selected' : ''}>${i === 30 ? 'Last day of the month' : `${ordinal(i + 1)} of the month`}</option>`).join('')}</select></div>
        ${paidAny ? '' : `<div class="field"><label for="f-start">First month</label><select id="f-start" class="input" name="start_month">${monthOptions(monthRange(start0 < addMonths(now, -24) ? start0 : addMonths(now, -24), addMonths(now, 12)), start0)}</select></div>`}
      </div>
      ${pl ? `<div class="field" id="from-box" hidden><label for="f-from">Use the new amount and day from</label><select id="f-from" class="input" name="from_month">${monthOptions(fromMonths, from0)}<option value="${start0}">The very start (to fix a mistake)</option></select><span class="hint">Months before that stay as they were.${pl.next_change ? ` This replaces the change already planned for ${esc(monthName(pl.next_change.from_month))}, if it comes after.` : ''}</span></div>` : ''}
      ${pl?.end_month ? '' : `<div class="field"><span class="lbl">For how long?</span>
        <div class="seg seg-full" role="radiogroup" aria-label="For how long">
          <label><input type="radio" name="len" value="open"${fixed ? '' : ' checked'}><span>Until I stop it</span></label>
          <label><input type="radio" name="len" value="fixed"${fixed ? ' checked' : ''}><span>Fixed number</span></label>
        </div>
        <label class="count" id="count-box"${fixed ? '' : ' hidden'}><input class="input num" name="payment_count" inputmode="numeric" value="${pl?.payment_count || 12}" autocomplete="off"> months</label>
      </div>`}
      <div class="field"><label for="f-note">Note <span class="hint">· optional</span></label><textarea id="f-note" class="input" name="note" maxlength="2000">${esc(pl?.note)}</textarea></div>
      ${pl ? '' : `<p class="callout" id="preview"></p>`}
      ${foot(pl ? 'Save' : 'Save monthly payment')}`, async (f) => {
      const amount = toMinor(f.amount.value);
      if (!f.title.value.trim()) throw new Error('Say what it is for, e.g. Credit card share.');
      if (!amount) throw new Error('Enter an amount, e.g. 10000 or 10,000.50');
      const body = { title: f.title.value, note: f.note.value };
      const due_day = +f.due_day.value;
      if (f.len) {
        const count = f.len.value === 'fixed' ? +f.payment_count.value.replace(/[,\s]/g, '') : null;
        if (count !== null && (!Number.isInteger(count) || count < 1 || count > 600)) throw new Error('Enter how many months, e.g. 12.');
        body.payment_count = count;
      }
      if (!paidAny) {
        Object.assign(body, { direction: f.direction.value, currency: f.currency.value, start_month: f.start_month.value });
        state.lastCurrency = body.currency; localStorage.setItem('lend.currency', body.currency);
      }
      if (pl) {
        if (amount !== pl.current.amount || due_day !== pl.current.due_day) {
          const start = body.start_month || pl.start_month;
          Object.assign(body, { amount, due_day, from_month: f.from_month.value === pl.start_month || f.from_month.value < start ? start : f.from_month.value });
        }
        await api(`/api/plans/${pl.id}`, { method: 'PATCH', json: body });
        closeSheet(); toast('Saved');
      } else {
        await api('/api/plans', { method: 'POST', json: { ...body, amount, due_day, person_id: state.person.person.id } });
        closeSheet(); toast('Monthly payment added');
      }
      route();
    });
    let startTouched = !!pl;
    const sync = (e) => {
      if (e?.target.name === 'start_month') startTouched = true;
      const day = +form.due_day.value;
      // If this month's due day has already gone, start next month unless told otherwise.
      if (!startTouched) form.start_month.value = dueDate(now, day) < today() ? addMonths(now, 1) : now;
      if (form.len) $('#count-box', form).hidden = form.len.value !== 'fixed';
      if (pl) { $('#from-box', form).hidden = toMinor(form.amount.value) === pl.current.amount && day === pl.current.due_day; return; }
      const amount = toMinor(form.amount.value);
      const c = form.currency.value;
      const start = form.start_month.value;
      const count = form.len.value === 'fixed' ? +form.payment_count.value || 0 : 0;
      const last = count ? addMonths(start, count - 1) : '';
      const due = start <= now ? monthRange(start, last && last < now ? last : now).length : 0;
      $('#preview', form).innerHTML = [
        `First one due <b>${esc(fmtDate(dueDate(start, day)))}</b>.`,
        due > 1 ? `<b>${due} months are already due</b>${amount ? ` (${esc(money(amount * due, c))})` : ''}. Pick a later first month if that’s not right.` : '',
        count && amount ? `${plural(count, 'payment')}, ${esc(money(amount * count, c))} in all, ending ${esc(monthName(last))}.` : '',
      ].filter(Boolean).join(' ') + '<br>Don’t add money that is already in a loan here, or it will count twice.';
    };
    form.addEventListener('input', sync);
    form.addEventListener('change', sync);
    sync();
  }

  function planPaySheet(pl) {
    const mine = pl.direction === 'borrowed';
    const unpaid = pl.months.filter((m) => m.balance > 0);
    const sel = unpaid[0];
    if (!sel) return;
    // The chosen month first, then anything left over goes to the oldest unpaid months.
    const spread = (month, amount) => {
      const out = [];
      for (const m of [...unpaid.filter((x) => x.month === month), ...unpaid.filter((x) => x.month !== month)]) {
        if (amount <= 0) break;
        const take = Math.min(amount, m.balance);
        out.push({ month: m.month, amount: take, full: take === m.balance });
        amount -= take;
      }
      return { out, left: amount };
    };
    const form = openSheet(`${head('Record payment', esc(pl.title))}
      <div class="field"><label for="f-month">For</label><select id="f-month" class="input" name="month">${unpaid.map((m) => `<option value="${m.month}">${esc(monthName(m.month))} — ${esc(money(m.balance, pl.currency))} ${m.upcoming ? '(early)' : 'left'}</option>`).join('')}</select></div>
      <div class="field"><label for="f-amt">${mine ? 'Amount you paid' : 'Amount received'}</label>
        <div class="money"><input class="input" value="${esc(pl.currency)}" disabled aria-label="Currency"><input id="f-amt" class="input big num" name="amount" inputmode="decimal" placeholder="0" value="${fmtNum(sel.balance)}" autofocus autocomplete="off"></div>
        <div class="quick" id="quick"></div>
      </div>
      <p class="callout" id="covers"></p>
      <div class="field"><label for="f-paid">${mine ? 'Date paid' : 'Date received'}</label><input id="f-paid" class="input" type="date" name="paid_on" value="${today()}" max="${today()}"></div>
      <div class="field"><label for="f-note">Note <span class="hint">· optional</span></label><input id="f-note" class="input" name="note" maxlength="1000" placeholder="e.g. Bank transfer"></div>
      ${foot('Save payment')}`, async (f) => {
      const amount = toMinor(f.amount.value);
      if (!amount) throw new Error('Enter the amount.');
      const { out, left } = spread(f.month.value, amount);
      if (left > 0) throw new Error(`That is ${money(left, pl.currency)} more than everything left on this plan.`);
      await api(`/api/plan-payments?today=${today()}`, { method: 'POST', json: { plan_id: pl.id, paid_on: f.paid_on.value, note: f.note.value, months: out.map(({ month, amount: a }) => ({ month, amount: a })) } });
      closeSheet(); toast(`${money(amount, pl.currency)} recorded`); route();
    });
    const covers = () => {
      const amount = toMinor(form.amount.value);
      const { out, left } = spread(form.month.value, amount || 0);
      const full = out.filter((x) => x.full).map((x) => shortMonth(x.month));
      const part = out.find((x) => !x.full);
      $('#covers', form).innerHTML = !amount ? 'Enter the amount.'
        : left ? 'That is more than everything left on this plan.'
        : [full.length ? `Pays <b>${esc(joinAnd(full))}</b> in full.` : '', part ? `${full.length ? 'The other ' : ''}${esc(money(part.amount, pl.currency))} goes towards <b>${esc(shortMonth(part.month))}</b>.` : ''].filter(Boolean).join(' ');
    };
    const pick = (fill) => {
      const m = unpaid.find((x) => x.month === form.month.value);
      if (fill) form.amount.value = fmtNum(m.balance);
      const opts = [[m.balance, shortMonth(m.month)]];
      if (!m.upcoming && pl.owed > m.balance) opts.push([pl.owed, 'Everything owed']);
      $('#quick', form).innerHTML = opts.map(([v, lbl]) => `<button type="button" data-v="${v}">${esc(lbl)} · ${esc(fmtNum(v))}</button>`).join('');
      covers();
    };
    form.month.addEventListener('change', () => pick(true));
    form.amount.addEventListener('input', covers);
    $('#quick', form).addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (b) { form.amount.value = fmtNum(+b.dataset.v); covers(); } });
    pick(false);
  }

  // Pause, resume and end all ask one thing: which month.
  function planMonthSheet(pl, { title, text, label, field, months, sel, button, done }) {
    openSheet(`${head(title, esc(pl.title))}<p class="sheet-text">${text}</p>
      <div class="field"><label for="f-month">${label}</label><select id="f-month" class="input" name="month">${monthOptions(months, sel || months[0])}</select></div>
      ${foot(button)}`, async (f) => {
      await api(`/api/plans/${pl.id}`, { method: 'PATCH', json: { [field]: f.month.value } });
      closeSheet(); toast(done); route();
    });
  }
  const latest = (...ms) => ms.filter(Boolean).sort().pop();
  function pausePlan(pl) {
    const paid = lastPaidMonth(pl);
    const from = latest(thisMonth(), pl.start_month, paid && addMonths(paid, 1));
    planMonthSheet(pl, { title: 'Pause', label: 'Pause from', field: 'pause_from', months: monthRange(from, addMonths(from, 11)), button: 'Pause', done: 'Paused',
      text: `Nothing new will be due until you resume. Months already owed stay owed.${pl.payment_count ? ' The paused months move to the end, so the number of payments stays the same.' : ''}` });
  }
  function resumePlan(pl) {
    const ended = pl.state === 'ended';
    const from = latest(thisMonth(), ended ? '' : pl.pause?.from_month);
    planMonthSheet(pl, { title: ended ? 'Start again' : 'Resume', label: 'Due again from', field: 'resume_from', months: monthRange(from, addMonths(from, 11)), button: ended ? 'Start again' : 'Resume', done: ended ? 'Started again' : 'Resumed',
      text: 'The months in between are not owed.' });
  }
  function endPlan(pl) {
    const now = thisMonth();
    const from = latest(pl.start_month, lastPaidMonth(pl));
    planMonthSheet(pl, { title: 'End', label: 'Last month to pay', field: 'end_month', months: monthRange(from, addMonths(latest(from, now), 12)), sel: latest(from, now), button: 'End it', done: 'End month saved',
      text: 'Nothing is due after this month. The history stays, and so does anything still unpaid.' });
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
    const mb = e.target.closest('[data-month]');
    if (mb) { state.month = mb.dataset.month; drawMonth(); return; }
    const a = e.target.closest('[data-act]');
    if (!a) return;
    const id = a.dataset.id;
    const P = state.person;
    const loan = id && P ? P.loans.find((l) => l.id === id) : null;
    const plan = id ? (state.plans || []).find((x) => x.id === id) : null;
    switch (a.dataset.act) {
      case 'close': closeSheet(); break;
      case 'reload': route(); break;
      case 'add-person': personSheet(); break;
      case 'edit-person': personSheet(P.person); break;
      case 'delete-person':
        confirmSheet({
          title: `Delete ${P.person.name}?`,
          text: `This removes ${esc(P.person.name)} with ${plural(P.loans.length, 'loan')}${P.plans.length ? `, ${plural(P.plans.length, 'monthly payment')}` : ''}, every repayment and every attached file. It can't be undone.`,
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
      case 'add-plan': planSheet(); break;
      case 'edit-plan': planSheet(plan); break;
      case 'plan-pay': planPaySheet(plan); break;
      case 'pause-plan': pausePlan(plan); break;
      case 'resume-plan': resumePlan(plan); break;
      case 'end-plan': endPlan(plan); break;
      case 'plan-paid': {
        const m = plan.months.find((x) => x.month === a.dataset.m);
        confirmSheet({
          title: `${monthName(m.month)} paid?`,
          text: `This records <b>${esc(money(m.balance, plan.currency))}</b> ${plan.direction === 'borrowed' ? 'paid by you' : 'received'} today for ${esc(plan.title)}. For a different amount or date, use Record payment.`,
          label: 'Yes, paid',
          cls: 'btn-primary',
          action: async () => { await api(`/api/plan-payments?today=${today()}`, { method: 'POST', json: { plan_id: plan.id, paid_on: today(), months: [{ month: m.month, amount: m.balance }] } }); toast(`${shortMonth(m.month)} paid`); route(); },
        });
        break;
      }
      case 'delete-plan-payment': {
        const pl = P.plans.find((x) => x.months.some((m) => m.payments.some((y) => y.id === id)));
        const r = pl.months.flatMap((m) => m.payments).find((x) => x.id === id);
        confirmSheet({
          title: 'Delete this payment?',
          text: `${esc(money(r.amount, pl.currency))} for ${esc(monthName(r.month))}. That month goes back to unpaid for this amount.`,
          label: 'Delete payment',
          action: async () => { await api(`/api/plan-payments/${id}`, { method: 'DELETE' }); toast('Payment deleted'); route(); },
        });
        break;
      }
      case 'delete-plan': {
        const n = plan.months.reduce((t, m) => t + m.payments.length, 0);
        confirmSheet({
          title: 'Delete this monthly payment?',
          text: `${esc(plan.title)}, with ${plural(n, 'recorded payment')} and anything still owed on it. It can't be undone. To stop it but keep the history, use End.`,
          label: 'Delete',
          action: async () => { await api(`/api/plans/${plan.id}`, { method: 'DELETE' }); toast('Deleted'); route(); },
        });
        break;
      }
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

  // Left open overnight: refresh when it comes back, so a new month or an overdue day shows by itself.
  let shownOn = today();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || shownOn === today() || sheet.open) return;
    shownOn = today(); route();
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
