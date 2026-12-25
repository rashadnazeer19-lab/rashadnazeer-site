// portfolio.rashadnazeer.lk — hub page + one page per case study.
// Built into dist/portfolio/. On the portfolio subdomain, functions/_middleware.js serves
// that folder at the root, so every link here is relative ("./", "slug") and works on both hosts.
import * as D from './portfolio-data.mjs';
import { WINS, PORTFOLIO, QUOTES } from './data.mjs';
import { winCard, quoteCard } from './pages/index.mjs';

export default (ctx) => {
  const { esc, icon, ld, PERSON, settings, waIcon } = ctx;
  const hire = 'Hi Rashad, I saw your portfolio and would like to talk.';
  const fmtM = (v) => (v >= 1 ? `$${v.toFixed(2)}M` : `$${Math.round(v * 1000)}K`);
  const ps = (arr) => (Array.isArray(arr) ? arr : [arr]).map((x) => `<p>${esc(x)}</p>`).join('');
  const bySlug = Object.fromEntries(D.CASES.map((c) => [c.slug, c]));
  const SHOTS = D.CASES.flatMap((c) => c.shots || []);
  const SHOT_V = 2; // bump when a screenshot file changes (images are cached for 30 days)

  // ---------- chrome ----------
  // [data-main-only] = links back to rashadnazeer.lk. functions/_middleware.js removes them on
  // portfolio.rashadnazeer.lk, so the link shared with clients stays portfolio-only.
  const cur = (on, v = 'page') => (on ? ` aria-current="${v}"` : '');
  const homeCrumb = '<span data-main-only><a href="/">Home</a> / </span>';
  const header = (active = '') => `<div class="pf-back" data-main-only><div class="wrap"><a href="/"><span aria-hidden="true">←</span> Back to main site</a></div></div>
<header class="site-header">
  <nav class="nav" aria-label="Portfolio">
    <a class="brand" href="./" aria-label="Rashad Nazeer portfolio home"><span class="brand-mark" aria-hidden="true">RN</span><span class="brand-name">Rashad Nazeer</span><span class="pf-pill">Portfolio</span></a>
    <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav-links"><span></span></button>
    <div class="nav-links" id="nav-links">
      <a href="./#work"${cur(active === 'case', 'true')}>Case studies</a>
      <a href="./#approach">Approach</a>
      <a href="./#experience">Experience</a>
      <a href="screenshots"${cur(active === 'screenshots')}>Screenshots</a>
      <a class="pf-menu-home" data-main-only href="/">Back to main site</a>
      <a class="btn btn-primary btn-sm" data-wa="${esc(hire)}" href="#contact">WhatsApp me</a>
    </div>
  </nav>
</header>`;

  const footer = `<footer class="site-footer">
  <div class="footer-grid pf-footer">
    <div class="footer-brand">
      <a class="brand" href="./"><span class="brand-mark" aria-hidden="true">RN</span><span class="brand-name">Rashad Nazeer</span></a>
      <p>Performance marketing: Meta, Google and retail media. Based in Kandy, Sri Lanka, working with teams in the US, the Gulf and Asia.</p>
    </div>
    <div><h4>Portfolio</h4><ul>${D.CASES.map((c) => `<li><a href="${c.slug}">${esc(c.title)}</a></li>`).join('')}<li><a href="screenshots">Campaign screenshots</a></li><li data-main-only><a href="/">← Main site</a></li></ul></div>
    <div><h4>Contact</h4><ul>
      <li><a data-wa="${esc(hire)}" href="#">WhatsApp</a></li>
      ${settings.email ? `<li><a href="mailto:${esc(settings.email)}">${esc(settings.email)}</a></li>` : ''}
      ${settings.linkedin ? `<li><a href="${esc(settings.linkedin)}" rel="me noopener" target="_blank">LinkedIn</a></li>` : ''}
    </ul></div>
  </div>
  <div class="footer-bottom"><div class="wrap"><span>© <span data-year>${new Date().getFullYear()}</span> Rashad Nazeer</span><span>Clients are named only with their approval. Numbers come from the reports named on each case.</span></div></div>
</footer>
<a class="wa-float" data-wa="${esc(hire)}" href="#" aria-label="Chat on WhatsApp">${waIcon}</a>`;

  const cta = (h = 'Have a growth problem worth solving?', p = 'I’m open to roles, freelance and consulting work with agencies and brands. Tell me what you’re trying to grow and I’ll reply within a day.') => `<section class="section-sm" id="contact">
  <div class="wrap">
    <div class="cta-band reveal">
      <div><h2>${esc(h)}</h2><p>${esc(p)}</p></div>
      <div class="btns">
        <a class="btn btn-light" data-wa="${esc(hire)}" href="#">WhatsApp me</a>
        ${settings.email ? `<a class="btn btn-ghost-light" href="mailto:${esc(settings.email)}">Email</a>` : ''}
        ${settings.linkedin ? `<a class="btn btn-ghost-light" href="${esc(settings.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}
      </div>
    </div>
  </div>
</section>`;

  // ---------- visuals ----------
  const fig = (title, sub, inner, cap = '') => `<figure class="pf-fig reveal">
  <figcaption class="pf-fig-head"><strong>${esc(title)}</strong>${sub ? `<span>${esc(sub)}</span>` : ''}</figcaption>
  ${inner}
  ${cap ? `<p class="pf-cap">${esc(cap)}</p>` : ''}
</figure>`;

  const hbars = (rows, max, unit = '', fmt = (v) => v) => `<div class="pf-hbars">${rows.map(([n, v, hi]) => `<div class="pf-hbar${hi ? ' hi' : ''}" title="${esc(n)}: ${fmt(v)}${unit}">
    <span class="n">${esc(n)}</span><span class="t"><i style="width:${Math.max(1.5, (v / max) * 100).toFixed(1)}%"></i></span><b>${fmt(v)}${unit}</b></div>`).join('')}</div>`;

  const V = {
    lanes: (c) => `<div class="pf-lanes reveal">${c.data.lanes.map((l, i) => `<div class="pf-lane">
      <span class="pf-k">Lane ${i + 1} · ${esc(l.kind)} · ${esc(l.when)}</span>
      <h3>${esc(l.name)}</h3>
      <dl>
        <dt>Audiences</dt><dd><ul>${l.audience.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></dd>
        <dt>Channels</dt><dd>${esc(l.channels)}</dd>
        <dt>Goal</dt><dd><strong>${esc(l.goal)}</strong></dd>
      </dl>
    </div>`).join('')}</div>`,

    mix: (c) => {
      const m = c.data.mix; const max = Math.max(...m.rows.flatMap(([, a, b]) => [a, b]));
      const cell = (v, n, col) => `<span class="cell" title="${esc(n)}, ${esc(col)}: ${v ? `${v}%` : 'not used'}">${v ? `<span class="t"><i style="width:${((v / max) * 100).toFixed(1)}%"></i></span><b>${v}%</b>` : '<span class="none">–</span>'}</span>`;
      return fig('Planned channel mix', 'Share of each phase’s media plan', `<div class="pf-mix" role="table" aria-label="Planned channel mix">
        <div class="pf-mix-row head" role="row"><span role="columnheader">Channel</span>${m.cols.map((x) => `<span role="columnheader">${esc(x)}</span>`).join('')}</div>
        ${m.rows.map(([n, a, b], i) => `<div class="pf-mix-row${i === 0 ? ' hi' : ''}" role="row"><span class="n" role="rowheader">${esc(n)}</span>${cell(a, n, m.cols[0])}${cell(b, n, m.cols[1])}</div>`).join('')}
      </div>`, m.caption);
    },

    moves: (c) => `<div class="pf-moves reveal">${c.data.moves.map((m) => `<div class="pf-move">
      <div class="pf-move-path"><span>${esc(m.from)}</span>${icon('arrow')}<span>${esc(m.to)}</span></div>
      <b>${esc(m.amt)}</b>
      <p>${esc(m.why)}</p>
    </div>`).join('')}</div>`,

    event: (c) => { const e = c.data.event; return `<div class="pf-event reveal">
      <div class="pf-event-head"><span class="pf-k">${esc(e.note)}</span><h3>${esc(e.title)}</h3></div>
      <div class="pf-event-grid">${e.stats.map(([b, l]) => `<div><b>${esc(b)}</b><span>${esc(l)}</span></div>`).join('')}</div>
    </div>`; },

    pairs: (c) => `<div class="pf-pairs">${c.data.pairs.map((p) => fig(p.title, p.window, hbars(p.bars, Math.max(...p.bars.map((b) => b[1])), '×', (v) => v.toFixed(2)), p.move)).join('')}</div>
      <p class="pf-cap">Green is the audience that got more budget. Bars show ROAS before the change, not an uplift.</p>`,

    log: (c) => `<div class="table-wrap reveal"><table class="pf-log">
      <caption class="sr-only">Decision log, 27 February 2025</caption>
      <thead><tr><th scope="col">Campaign</th><th scope="col">What the data showed</th><th scope="col">Decision</th><th scope="col">Why</th></tr></thead>
      <tbody>${c.data.log.map(([a, b, d, e]) => `<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td><td><strong>${esc(d)}</strong></td><td>${esc(e)}</td></tr>`).join('')}</tbody>
    </table></div>`,

    sos: (c) => fig('Share of search', 'Historical benchmark used for diagnosis', `${hbars(c.data.sos, 45, '%', (v) => v.toFixed(1))}
      <p class="pf-gap"><b>13.8 points</b> between QNB and the market leader</p>`),

    alloc: (c) => fig('Proposed search budget', 'Eight pillars, each with one job', `<div class="pf-alloc">${c.data.alloc.map(([n, v, j]) => `<div class="pf-alloc-row" title="${esc(n)}: ${v}%">
        <div class="l"><strong>${esc(n)}</strong><span>${esc(j)}</span></div>
        <span class="t"><i style="width:${((v / 20) * 100).toFixed(1)}%"></i></span><b>${v}%</b></div>`).join('')}</div>`, 'Proposed split of the search budget, June 2025.'),

    steps: (c) => `<ol class="steps pf-steps reveal" style="--n:4">${c.data.steps.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('')}</ol>`,

    wins: () => `<div class="grid-2 wins pf-wins">${WINS.map((w, i) => winCard(w, i, esc)).join('\n')}</div>`,

    networks: () => { const max = Math.max(...PORTFOLIO.networks.map(([, v]) => v)); return fig('Spend by retail network', PORTFOLIO.period, `<div class="bars">${PORTFOLIO.networks.map(([n, v]) => `<div class="bar" title="${esc(n)}: ${fmtM(v)}"><span class="bl">${esc(n)}</span><span class="bt"><span style="width:${Math.max(2, (v / max) * 100).toFixed(1)}%"></span></span><span class="bv">${fmtM(v)}</span></div>`).join('')}</div>`); },

    brands: () => `<div class="table-wrap reveal"><table class="pf-table">
      <caption class="sr-only">All nine brands, ${esc(PORTFOLIO.period)}</caption>
      <thead><tr><th scope="col">Brand</th><th scope="col">Ad spend</th><th scope="col">Attributed sales</th><th scope="col">ROAS</th><th scope="col">New-to-brand</th><th scope="col">Networks</th></tr></thead>
      <tbody>${PORTFOLIO.brands.map(([b, sp, sa, r, n, c]) => `<tr><th scope="row">${esc(b)}</th><td>${sp}</td><td>${sa}</td><td>${r}</td><td>${n}</td><td>${c}</td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">Total</th><td>$12.67M</td><td>$33.04M</td><td>2.84x</td><td>38%</td><td>11</td></tr></tfoot>
    </table></div>`,
  };
  const where = { approach: ['lanes', 'mix', 'pairs', 'sos', 'alloc'], execution: ['moves', 'steps'], outcome: ['event', 'log', 'wins', 'networks', 'brands'] };
  const visualsFor = (c, slot) => {
    const keys = c.slug === 'retail-media' ? ['wins', 'networks', 'brands'] : c.visuals;
    return keys.filter((k) => where[slot].includes(k)).map((k) => V[k](c)).join('\n');
  };

  // ---------- case page ----------
  const caseCard = (c, i) => `<a class="card pf-card reveal" style="--d:${(i % 3) * 0.06}s" href="${c.slug}" data-tags="${c.tags.join(' ')}">
    <span class="num">${c.no}</span>
    <span class="pf-k">${esc(c.employer)} · ${esc(c.period)}</span>
    <h3>${esc(c.title)}</h3>
    <div class="win-big"><b>${esc(c.big[0])}</b><span>${esc(c.big[1])}</span></div>
    <p>${esc(c.card)}</p>
    <div class="pf-plats">${c.platforms.slice(0, 4).map((p) => `<span>${esc(p)}</span>`).join('')}${c.platforms.length > 4 ? `<span>+${c.platforms.length - 4}</span>` : ''}</div>
    <span class="more">Read the case <span>→</span></span>
  </a>`;

  const block = (n, label, inner) => `<div class="pf-block">
    <div class="pf-label reveal"><span>${n}</span>${esc(label)}</div>
    <div class="pf-body">${inner}</div>
  </div>`;

  // Real ad-account screenshots. Private details (account IDs, competitor names) are covered in the image itself.
  const SHOT_NOTE = 'Real screenshots from the ad accounts. Account IDs and competitor names are covered; everything else is as captured.';
  const shotGrid = (shots) => `<div class="pf-shot-grid">${shots.map((s) => `<figure class="pf-shot${s.wide ? ' wide' : ''} reveal">
        <a href="/images/portfolio/${s.src}?v=${SHOT_V}" data-lightbox target="_blank" rel="noopener" aria-label="Open full size: ${esc(s.title)}"><img src="/images/portfolio/${s.src}?v=${SHOT_V}" alt="Screenshot: ${esc(s.title)}" width="1600" height="${s.h}" loading="lazy"><span class="pf-zoom" aria-hidden="true">${icon('search')}</span></a>
        <figcaption><strong>${esc(s.title)}</strong><span>${esc(s.caption)}</span></figcaption>
      </figure>`).join('')}</div>`;
  const shotsFor = (c) => (c.shots?.length ? `<div class="pf-shots">
      <p class="pf-shots-h reveal">${icon('shield')}<span><strong>From the ad accounts.</strong> ${esc(SHOT_NOTE.replace('Real screenshots from the ad accounts. ', ''))} Click any screenshot to enlarge it.</span></p>
      ${shotGrid(c.shots)}
      <a class="link-arrow reveal" href="screenshots">See all campaign screenshots <span>→</span></a>
    </div>` : '');

  const casePage = (c, i) => {
    const prev = D.CASES[(i - 1 + D.CASES.length) % D.CASES.length];
    const next = D.CASES[(i + 1) % D.CASES.length];
    return {
      file: `portfolio/${c.slug}.html`,
      title: `${c.title} | Rashad Nazeer, portfolio`,
      description: c.card,
      path: `/portfolio/${c.slug}`,
      canonical: `${D.PF_URL}/${c.slug}`,
      header: header('case'), footer,
      type: 'article',
      schema: ld({ '@type': 'Article', headline: c.title, description: c.card, author: PERSON, url: `${D.PF_URL}/${c.slug}`, about: c.platforms.join(', ') }),
      body: `
<section class="page-hero dark pf-hero">
  <div class="wrap">
    <nav class="crumbs reveal" aria-label="Breadcrumb">${homeCrumb}<a href="./">Portfolio</a> / Case ${c.no}</nav>
    <p class="eyebrow reveal">${esc(c.client)}</p>
    <h1 class="h1 reveal" style="max-width:900px">${esc(c.title)}</h1>
    <p class="lead reveal" style="max-width:760px">${esc(c.summary)}</p>
    <dl class="pf-meta reveal">
      <div><dt>Role</dt><dd>${esc(c.role)}, ${esc(c.employer)}</dd></div>
      <div><dt>Period</dt><dd>${esc(c.period)}</dd></div>
      <div><dt>Market</dt><dd>${esc(c.market)}</dd></div>
      <div><dt>Objective</dt><dd>${esc(c.objective)}</dd></div>
    </dl>
    <div class="pf-plats dark-plats reveal">${c.platforms.map((p) => `<span>${esc(p)}</span>`).join('')}</div>
    <div class="stats reveal">${c.stats.map(([b, l]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(l)}</span></div>`).join('')}</div>
  </div>
</section>

<section class="section pf-case">
  <div class="wrap">
    ${block('01', 'The challenge', `<div class="prose reveal">${ps(c.challenge)}</div>`)}
    ${block('02', 'The insight', `<div class="prose reveal pf-insight">${ps(c.insight)}</div>`)}
    ${block('03', 'The approach', `<div class="prose reveal">${ps(c.approach)}</div>${visualsFor(c, 'approach')}`)}
    ${block('04', 'Execution', `<ul class="checks reveal">${c.execution.map((x) => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>${visualsFor(c, 'execution')}`)}
    ${block('05', 'The outcome', `<div class="prose reveal">${ps(c.outcome)}</div>${visualsFor(c, 'outcome')}${shotsFor(c)}`)}
    ${block('06', 'Why it matters for you', `<p class="pf-relevance reveal">${esc(c.relevance)}</p><p class="pf-evidence reveal">${icon('shield')}<span>${esc(c.evidence)}</span></p>`)}
  </div>
</section>

<section class="section-sm ivory">
  <div class="wrap pf-pn">
    <a class="pf-pn-link reveal" href="${prev.slug}"><span>← Previous case</span><strong>${esc(prev.title)}</strong></a>
    <a class="pf-pn-link reveal" href="./#work"><span>All work</span><strong>Back to the case studies</strong></a>
    <a class="pf-pn-link next reveal" href="${next.slug}"><span>Next case →</span><strong>${esc(next.title)}</strong></a>
  </div>
</section>
${cta()}`,
    };
  };

  // ---------- hub ----------
  const hub = {
    file: 'portfolio/index.html',
    title: 'Rashad Nazeer | Performance Marketing Portfolio: Meta, Google, B2B and Retail Media',
    description: 'Case studies from Rashad Nazeer: Meta and Google Ads, B2B lead generation, event registrations, enterprise search and US retail media, with the numbers and where they come from.',
    path: '/portfolio/',
    canonical: `${D.PF_URL}/`,
    header: header(), footer,
    schema: ld({ '@type': 'ProfilePage', name: 'Rashad Nazeer, performance marketing portfolio', url: `${D.PF_URL}/`, mainEntity: PERSON }),
    body: `
<section class="page-hero dark pf-hero pf-hub-hero">
  <div class="wrap pf-hub-grid">
    <div>
      <p class="eyebrow reveal">Rashad Nazeer · Performance marketing portfolio</p>
      <h1 class="h-display reveal" style="--d:.05s">Paid media built around <em class="accent">business outcomes.</em></h1>
      <p class="lead reveal" style="--d:.1s">${esc(D.POSITIONING)}</p>
      <div class="btns reveal" style="margin-top:34px;--d:.15s">
        <a class="btn btn-gold" href="#work">See the case studies</a>
        <a class="btn btn-ghost-light" href="screenshots">${icon('image')}Campaign screenshots</a>
      </div>
    </div>
    <div class="headshot pf-headshot reveal" style="--d:.1s"><img src="/images/brand/rashad-headshot-480.webp" width="480" height="480" alt="Portrait of Rashad Nazeer" fetchpriority="high"></div>
  </div>
  <div class="wrap"><div class="stats stats-4 reveal">${D.HERO_STATS.map(([b, l]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(l)}</span></div>`).join('')}</div></div>
</section>

<section class="section" id="work" aria-labelledby="work-h">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow reveal">Case studies</p><h2 id="work-h" class="h2 reveal">Six problems, and how I solved them</h2></div>
      <p class="lead reveal">Each case stands on its own: the problem, what I noticed, what I did, and what happened. Pick one, or filter by what you need.</p>
    </div>
    <div class="filters reveal" data-case-filters role="group" aria-label="Filter case studies">${D.FILTERS.map(([k, l], i) => `<button class="filter" type="button" data-filter="${k}" aria-pressed="${i === 0}">${esc(l)}</button>`).join('')}</div>
    <div class="grid-3 pf-cards">${D.CASES.map(caseCard).join('\n')}</div>
    <a class="pf-proof reveal" href="screenshots">
      <span class="pf-proof-imgs" aria-hidden="true">${SHOTS.slice(0, 3).map((x) => `<img src="/images/portfolio/${x.src}?v=${SHOT_V}" alt="" width="1600" height="${x.h}" loading="lazy">`).join('')}</span>
      <span class="pf-proof-txt"><small>Proof</small><strong>See the campaign screenshots</strong><span>${SHOTS.length} real screenshots from Meta, TikTok and Google Ads, dated and linked to their case studies.</span></span>
      <span class="btn btn-primary">Open screenshots <span aria-hidden="true">→</span></span>
    </a>
  </div>
</section>

<section class="section ivory" id="capabilities" aria-labelledby="cap-h">
  <div class="wrap split" style="align-items:start">
    <div><p class="eyebrow reveal">What I can do for you</p><h2 id="cap-h" class="h2 reveal">The same thinking, across industries</h2><p class="lead reveal" style="margin-top:18px">Different clients, same discipline: decide what growth means, measure it properly, and move money toward it.</p></div>
    <div class="rows reveal">${D.CAPABILITIES.map(([k, v, s]) => `<div><span class="k">${esc(k)}</span><span class="v">${esc(v)}<span class="pf-see">${s.map((x) => `<a href="${x}">Case ${bySlug[x].no}</a>`).join('')}</span></span></div>`).join('')}</div>
  </div>
</section>

<section class="section dark" id="approach" aria-labelledby="ap-h">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow reveal">Approach</p><h2 id="ap-h" class="h2 reveal">How I work</h2></div><p class="lead reveal">Six steps behind every case on this page.</p></div>
    <ol class="steps reveal" style="--n:3">${D.APPROACH.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('')}</ol>
  </div>
</section>

<section class="section" id="experience" aria-labelledby="ex-h">
  <div class="wrap split" style="align-items:start">
    <div>
      <p class="eyebrow reveal">Experience</p>
      <h2 id="ex-h" class="h2 reveal">Five years, four regions</h2>
      <ol class="timeline reveal" style="margin-top:32px">
        ${D.CAREER.map(([when, role, co, what]) => `<li><em class="when">${esc(when)}</em><strong>${esc(role)}</strong><span class="pf-co">${esc(co)}</span><span>${esc(what)}</span></li>`).join('\n        ')}
      </ol>
    </div>
    <div>
      <p class="eyebrow reveal">Certifications</p>
      <div class="pf-certs reveal">${D.CREDENTIALS.map((c) => {
        const art = c.badge ? `<img src="/images/certs/${c.badge}" alt="" width="64" height="64" loading="lazy">`
          : c.logo ? `<img class="lg" src="/images/certs/${c.logo}" alt="" width="40" height="40" loading="lazy">`
          : `<b>${esc(c.mono)}</b>`;
        const inner = `<span class="pf-cert-art${c.badge ? ' badge' : ''}">${art}</span><span class="pf-cert-txt"><small>${esc(c.issuer)}</small><strong>${esc(c.name)}</strong>${c.url ? '<em>Verify credential ↗</em>' : ''}</span>`;
        return c.url ? `<a class="pf-cert" href="${esc(c.url)}" target="_blank" rel="noopener" aria-label="${esc(c.name)}, ${esc(c.issuer)}: verify credential">${inner}</a>` : `<div class="pf-cert">${inner}</div>`;
      }).join('')}</div>
      <p class="pf-edu reveal"><strong>Education:</strong> ${esc(D.EDUCATION)}</p>
      <p class="eyebrow reveal" style="margin-top:40px">Tools</p>
      <div class="chips reveal">${D.TOOLS.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
      <p class="eyebrow reveal" style="margin-top:32px">Languages</p>
      <div class="chips reveal">${D.LANGUAGES.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>
    </div>
  </div>
</section>

<section class="section ivory" aria-labelledby="q-h">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow reveal">Recommendations</p><h2 id="q-h" class="h2 reveal">What colleagues say</h2></div>
    ${settings.linkedin ? `<a class="link-arrow reveal" href="${esc(settings.linkedin)}" target="_blank" rel="noopener">More on LinkedIn <span>→</span></a>` : ''}</div>
    <div class="grid-3 quotes">${QUOTES.slice(0, 3).map((q, i) => quoteCard(q, i, esc)).join('\n')}</div>
  </div>
</section>
${cta()}`,
  };

  const notFound = {
    file: 'portfolio/404.html',
    title: 'Page not found | Rashad Nazeer, portfolio',
    description: 'This page does not exist.',
    path: '/portfolio/404',
    noindex: true,
    header: header(), footer,
    body: `
<section class="page-hero ivory" style="min-height:60vh;display:grid;align-items:center">
  <div class="wrap">
    <p class="eyebrow">404</p>
    <h1 class="h1">This page doesn’t exist.</h1>
    <p class="lead">The case studies are all on the portfolio home page.</p>
    <div class="btns" style="margin-top:32px"><a class="btn btn-primary" href="./#work">See the case studies</a><a class="btn btn-outline" href="screenshots">Campaign screenshots</a><a class="btn btn-outline" data-main-only href="/">Main site</a></div>
  </div>
</section>`,
  };

  const shotCases = D.CASES.filter((c) => c.shots?.length);
  const plats = [...new Set(SHOTS.map((x) => x.title.split(' · ')[0].replace(/ Ads Manager| Ads/, '')))];
  const screenshots = {
    file: 'portfolio/screenshots.html',
    title: 'Campaign screenshots | Rashad Nazeer, portfolio',
    description: `Real screenshots from the ad accounts behind Rashad Nazeer’s case studies: ${plats.join(', ')}. Dated, with captions and links to each case.`,
    path: '/portfolio/screenshots',
    canonical: `${D.PF_URL}/screenshots`,
    header: header('screenshots'), footer,
    schema: ld({ '@type': 'CollectionPage', name: 'Campaign screenshots', url: `${D.PF_URL}/screenshots`, author: PERSON }),
    body: `
<section class="page-hero dark pf-hero">
  <div class="wrap">
    <nav class="crumbs reveal" aria-label="Breadcrumb">${homeCrumb}<a href="./">Portfolio</a> / Screenshots</nav>
    <p class="eyebrow reveal">Proof</p>
    <h1 class="h1 reveal">Campaign screenshots</h1>
    <p class="lead reveal" style="max-width:760px">${esc(SHOT_NOTE)} Each one is dated and linked to the case study it supports. Click any screenshot to enlarge it.</p>
    <div class="stats reveal">
      <div class="stat"><b>${SHOTS.length}</b><span>screenshots</span></div>
      <div class="stat"><b>${plats.length}</b><span>platforms: ${esc(plats.join(', '))}</span></div>
      <div class="stat"><b>${shotCases.length}</b><span>clients: ${esc(shotCases.map((c) => c.client.split(' ·')[0].replace(/ \(.*\)/, '')).join(' and '))}</span></div>
    </div>
  </div>
</section>
${shotCases.map((c, k) => `
<section class="section${k % 2 ? ' ivory' : ''}" aria-labelledby="sh-${c.slug}">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow reveal">Case ${c.no} · ${esc(c.client)}</p><h2 id="sh-${c.slug}" class="h2 reveal">${esc(c.title)}</h2></div>
      <a class="link-arrow reveal" href="${c.slug}">Read the case study <span>→</span></a>
    </div>
    ${shotGrid(c.shots)}
  </div>
</section>`).join('')}
${cta()}`,
  };

  const pages = [hub, screenshots, ...D.CASES.map(casePage), notFound];
  const sitemap = [`${D.PF_URL}/`, `${D.PF_URL}/screenshots`, ...D.CASES.map((c) => `${D.PF_URL}/${c.slug}`)];
  return { pages, sitemap, base: D.PF_URL };
};
