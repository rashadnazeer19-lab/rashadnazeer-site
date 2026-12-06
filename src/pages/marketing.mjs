import { WINS, EARLIER_WINS, QUOTES, PORTFOLIO } from '../data.mjs';
import { winCard, quoteCard } from './index.mjs';

export default ({ SITE, icon, ld, crumbsLd, PERSON, settings, esc }) => {
  const nets = [
    ['Walmart Connect', 'Sponsored Search, Display, onsite and offsite'],
    ['Roundel (Target)', 'Search, display and Target audiences'],
    ['Instacart Ads', 'Sponsored Product, Shoppable Display, promos'],
    ['Amazon Ads', 'Sponsored Products, Brands and Display'],
    ['DoorDash Ads', 'Sponsored listings and offers'],
    ['Kroger Precision Marketing', 'Onsite search and audience media'],
    ['Criteo (Albertsons)', 'Retail media across the Criteo network'],
    ["Sam's Club MAP", 'Member Access Platform'],
    ['Ibotta', 'Digital offers and rebates'],
    ['H-E-B Retail Media', 'Search and display on H-E-B'],
    ['Gopuff Ads', 'Sponsored products on quick commerce'],
  ];
  const maxNet = Math.max(...PORTFOLIO.networks.map(([, v]) => v));
  const fmtM = (v) => v >= 1 ? `$${v.toFixed(2)}M` : `$${Math.round(v * 1000)}K`;
  const ask = 'Hi Rashad, I found you on rashadnazeer.lk. I\'d like a free retail media audit for my brand.';
  const book = settings.calendly
    ? `<a class="btn btn-gold" href="${esc(settings.calendly)}" target="_blank" rel="noopener">Book a free audit call</a>`
    : `<a class="btn btn-gold" data-wa="${esc(ask)}" href="#">Get a free audit</a>`;
  return {
    title: 'Retail Media Manager — Walmart Connect, Roundel, Instacart & Amazon | Rashad Nazeer',
    description: 'Freelance retail media management for US CPG brands: Walmart Connect, Roundel, Instacart, Amazon, Kroger, DoorDash, Criteo and Sam\'s Club MAP. Real results and a free audit.',
    path: '/marketing',
    active: 'marketing',
    schema: ld({ '@type': 'Service', serviceType: 'Retail media management', name: 'Retail media management for CPG brands', provider: PERSON, areaServed: { '@type': 'Country', name: 'United States' }, url: `${SITE}/marketing` }) + crumbsLd([['Home', '/'], ['Retail Media', '/marketing']]),
    body: `
<section class="page-hero dark">
  <div class="wrap">
    <nav class="crumbs reveal" aria-label="Breadcrumb"><a href="/">Home</a> / Retail Media</nav>
    <p class="eyebrow reveal">Retail media · Freelance &amp; consulting</p>
    <h1 class="h1 reveal" style="max-width:880px">Retail media that <em class="accent">earns</em> its budget.</h1>
    <p class="lead reveal">In 2026 I managed $12.67M in retail media for 9 consumer brands across 11 networks. I focus on new-to-brand customers and on proving the lift on total sales, with reports that explain the why.</p>
    <div class="btns reveal" style="margin-top:34px">${book}<a class="btn btn-ghost-light" href="#results">See results</a></div>
    <div class="stats reveal">
      <div class="stat"><b>$12.67M</b><span>ad spend managed in 2026</span></div>
      <div class="stat"><b>$33.04M</b><span>attributed retailer sales, 2.84x blended ROAS</span></div>
      <div class="stat"><b>38%</b><span>of sales from new-to-brand customers ($12.0M)</span></div>
    </div>
  </div>
</section>

<section class="section" id="results" aria-labelledby="res-h">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow reveal">Results · 2026</p><h2 id="res-h" class="h2 reveal">What changed, and why it worked</h2></div>
      <p class="lead reveal">Brands I manage at Good Peeps. Names stay private; the numbers come straight from the reports.</p>
    </div>
    <div class="grid-3 wins">${WINS.map((w, i) => winCard(w, i, esc)).join('\n')}
      <a class="case win win-cta reveal" style="--d:.16s" data-wa="${esc(ask)}" href="#">
        <span class="tag">Your brand</span>
        <h3>Want a second opinion?</h3>
        <p>Send your retailers and monthly budget. I'll reply with the first three things I'd change.</p>
        <span class="more">Ask for a free audit <span>→</span></span>
      </a>
    </div>
  </div>
</section>


<section class="section ivory" id="portfolio" aria-labelledby="pf-h">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow reveal">Portfolio · ${esc(PORTFOLIO.period)}</p><h2 id="pf-h" class="h2 reveal">9 brands I grew in 2026</h2></div>
      <p class="lead reveal">Every brand, not just the best ones. Names withheld; numbers straight from retailer reporting.</p>
    </div>
    <div class="table-wrap reveal">
      <table class="pf-table">
        <thead><tr><th scope="col">Brand</th><th scope="col">Ad spend</th><th scope="col">Attributed sales</th><th scope="col">ROAS</th><th scope="col">New-to-brand</th><th scope="col">Networks</th></tr></thead>
        <tbody>${PORTFOLIO.brands.map(([b, sp, sa, r, n, c]) => `<tr><th scope="row">${esc(b)}</th><td>${sp}</td><td>${sa}</td><td>${r}</td><td>${n}</td><td>${c}</td></tr>`).join('')}</tbody>
        <tfoot><tr><th scope="row">Total</th><td>$12.67M</td><td>$33.04M</td><td>2.84x</td><td>38%</td><td>11</td></tr></tfoot>
      </table>
    </div>
    <div class="split" style="align-items:start;margin-top:64px">
      <div><p class="eyebrow reveal">Where the money went</p><h3 class="h3 reveal" style="font-size:30px">Spend by retail network</h3><p class="lead reveal" style="margin-top:14px">Search-first on the biggest shelves, then out to offers, quick commerce and regional grocers.</p></div>
      <div class="bars reveal">${PORTFOLIO.networks.map(([n, v]) => `<div class="bar"><span class="bl">${esc(n)}</span><span class="bt"><span style="width:${Math.max(2, (v / maxNet) * 100).toFixed(1)}%"></span></span><span class="bv">${fmtM(v)}</span></div>`).join('')}</div>
    </div>
    <p class="pf-note reveal">${esc(PORTFOLIO.note)}</p>
  </div>
</section>

<section class="section" aria-labelledby="early-h">
  <div class="wrap split" style="align-items:start">
    <div><p class="eyebrow reveal">Before retail media</p><h2 id="early-h" class="h2 reveal">E-commerce, search and social across Asia</h2><p class="lead reveal" style="margin-top:18px">At ADA and GroupM, before moving into US retail media.</p></div>
    <div class="rows reveal">${EARLIER_WINS.map(([k, v]) => `<div><span class="k">${esc(k)}</span><span class="v">${esc(v)}</span></div>`).join('')}</div>
  </div>
</section>

<section class="section ivory" aria-labelledby="net-h">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow reveal">Platforms</p><h2 id="net-h" class="h2 reveal">Networks I run hands-on</h2></div>
      <p class="lead reveal">In the platforms every week, not just in the strategy deck.</p>
    </div>
    <div class="grid-4">${nets.map(([n, d], i) => `<div class="tile reveal" style="--d:${(i % 4) * 0.06}s"><strong>${n}</strong><span>${d}</span></div>`).join('')}</div>
  </div>
</section>

<section class="section" aria-labelledby="svc-h">
  <div class="wrap split" style="align-items:start">
    <div><p class="eyebrow reveal">Services</p><h2 id="svc-h" class="h2 reveal">How I can help</h2><p class="lead reveal" style="margin-top:18px">Whether you're testing your first retailer or scaling across all of them.</p></div>
    <div class="rows reveal">
      <div><span class="k">Retail media audit</span><span class="v">Where spend is leaking, what's working, and the three moves I'd make first. Free for the first call.</span></div>
      <div><span class="k">Strategy &amp; budgets</span><span class="v">Which retailers, how much and which tactics, tied to new-to-brand and sales goals.</span></div>
      <div><span class="k">Launch &amp; optimisation</span><span class="v">Campaign builds, keyword and bid management, and weekly pacing so budgets land on target.</span></div>
      <div><span class="k">Tests that prove lift</span><span class="v">Budget and promo tests with a proper baseline, so you see the effect on total sales.</span></div>
      <div><span class="k">Reporting that makes sense</span><span class="v">Cross-retailer reports with ROAS, CPC and new-to-brand, plus what to do next.</span></div>
    </div>
  </div>
</section>


<section class="section ivory" aria-labelledby="pb-h">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow reveal">Playbook</p><h2 id="pb-h" class="h2 reveal">How I grow brands</h2></div><p class="lead reveal">The same six rules behind every number on this page.</p></div>
    <div class="grid-3">${PORTFOLIO.playbook.map(([t, d], i) => `<div class="card reveal" style="--d:${(i % 3) * 0.06}s"><span class="num">0${i + 1}</span><h3 style="font-size:22px;padding-right:28px">${esc(t)}</h3><p>${esc(d)}</p></div>`).join('')}</div>
  </div>
</section>

<section class="section dark" aria-labelledby="proc-h">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow reveal">Process</p><h2 id="proc-h" class="h2 reveal">How we'd work together</h2></div></div>
    <ol class="steps reveal">
      <li><strong>Audit</strong><span>Read-only access, a few days to dig in, findings on a call.</span></li>
      <li><strong>Plan</strong><span>Retailer mix, budgets and KPIs agreed up front.</span></li>
      <li><strong>Launch</strong><span>Builds and tracking checked before go-live.</span></li>
      <li><strong>Optimise &amp; report</strong><span>Weekly pacing, monthly reports, quarterly reviews.</span></li>
    </ol>
  </div>
</section>

<section class="section" aria-labelledby="q-h">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow reveal">Recommendations</p><h2 id="q-h" class="h2 reveal">What colleagues say</h2></div></div>
    <div class="grid-3 quotes">${QUOTES.map((q, i) => quoteCard(q, i, esc)).join('\n')}</div>
  </div>
</section>

<section class="section-sm">
  <div class="wrap">
    <div class="cta-band reveal">
      <div><h2>Get a free retail media audit</h2><p>Your retailers, your numbers, honest feedback. Open to freelance and consulting work with US brands and agencies.</p></div>
      <div class="btns">${settings.calendly ? `<a class="btn btn-light" href="${esc(settings.calendly)}" target="_blank" rel="noopener">Book a call</a>` : ''}<a class="btn ${settings.calendly ? 'btn-ghost-light' : 'btn-light'}" data-wa="${esc(ask)}" href="#">WhatsApp</a>${settings.email ? `<a class="btn btn-ghost-light" href="mailto:${esc(settings.email)}">Email</a>` : ''}${settings.linkedin ? `<a class="btn btn-ghost-light" href="${esc(settings.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}</div>
    </div>
  </div>
</section>`,
  };
};
