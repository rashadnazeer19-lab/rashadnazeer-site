import { WINS, QUOTES, CAREER, CERTS, MARKETS, PORTFOLIO } from '../data.mjs';

export const winCard = (w, i, esc) => `<article class="case win reveal" style="--d:${(i % 3) * 0.08}s">
  <span class="tag">${esc(w.tag)}</span>
  <div class="win-big"><b>${esc(w.big)}</b><span>${esc(w.bigLabel)}</span></div>
  <h3>${esc(w.title)}</h3>
  <ul>${w.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
  <p class="why"><strong>Why it worked:</strong> ${esc(w.why)}</p>
</article>`;

export const quoteCard = (q, i, esc) => `<figure class="quote reveal" style="--d:${(i % 3) * 0.08}s">
  <blockquote>“${esc(q.q)}”</blockquote>
  <figcaption><strong>${esc(q.n)}</strong><span>${esc(q.r)}</span></figcaption>
</figure>`;

export default ({ SITE, icon, ld, PERSON, settings, esc }) => {
  const networks = ['Walmart Connect', 'Instacart', 'Roundel · Target', 'Ibotta', 'Kroger Precision Marketing', "Sam's Club MAP", 'Amazon Ads', 'DoorDash', 'Criteo · Albertsons', 'H-E-B', 'Gopuff'];
  const academy = settings.academy_name || 'Practical AI Academy';
  const hire = 'Hi Rashad, I found you on rashadnazeer.lk and would like to talk about retail media for my brand.';
  return {
    title: 'Rashad Nazeer — Retail Media Manager for US Brands (Walmart, Target, Instacart)',
    description: 'Rashad Nazeer runs retail media for US consumer brands on Walmart Connect, Roundel, Instacart, Amazon, Kroger and more. Real results, five markets, open to freelance work.',
    path: '/',
    active: '',
    schema: ld({ '@graph': [PERSON, { '@type': 'WebSite', '@id': `${SITE}/#website`, name: 'Rashad Nazeer', url: `${SITE}/`, publisher: { '@id': `${SITE}/#rashad` } }] }),
    body: `
<section class="hero">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow reveal">Rashad Nazeer · Retail media manager</p>
      <h1 class="h1 reveal" style="--d:.05s">Retail media that wins <em class="accent">new customers</em>, not just clicks.</h1>
      <p class="lead reveal" style="--d:.1s">In 2026 I managed $12.7M in retail media for 9 consumer brands across 11 networks, from Walmart and Instacart to Target and Kroger. My rule: grow new customers and prove the lift on total sales.</p>
      <div class="btns reveal" style="--d:.15s">
        <a class="btn btn-primary" data-wa="${esc(hire)}" href="#contact">Hire me for retail media ${icon('arrow')}</a>
        <a class="btn btn-outline" href="#results">See results</a>
      </div>
      <p class="hero-note reveal" style="--d:.2s">Open to freelance and consulting work · Usually replies within a day</p>
    </div>
    <div class="portrait reveal" style="--d:.1s">
      <div class="arch-line" aria-hidden="true"></div>
      <div class="arch" aria-hidden="true"></div>
      <img src="/images/brand/rashad-portrait-800.webp" srcset="/images/brand/rashad-portrait-480.webp 480w, /images/brand/rashad-portrait-800.webp 800w" sizes="(max-width: 900px) 380px, 460px" width="800" height="1346" alt="Rashad Nazeer in a dark blazer, smiling" fetchpriority="high">
      <div class="chip-float chip-a"><span class="dot">${icon('chart')}</span><span><b>$33M</b>attributed sales in 2026</span></div>
      <div class="chip-float chip-b"><span class="dot">${icon('globe')}</span><span><b>$12.7M</b>ad spend managed this year</span></div>
    </div>
  </div>
</section>

<div class="marquee" aria-label="Retail media networks I manage">
  <div class="marquee-track">
    <span>${networks.join('</span><span>')}</span>
    <span aria-hidden="true">${networks.join('</span><span aria-hidden="true">')}</span>
  </div>
</div>


<section class="section-sm dark" aria-labelledby="yr-h">
  <div class="wrap">
    <p class="eyebrow reveal">2026 in numbers · ${esc(PORTFOLIO.period)}</p>
    <h2 id="yr-h" class="h2 reveal" style="max-width:760px">9 brands. 11 retail networks. One year.</h2>
    <div class="stats stats-4 reveal">${PORTFOLIO.totals.map(([b, l]) => `<div class="stat"><b>${esc(b)}</b><span>${esc(l)}</span></div>`).join('')}</div>
    <p class="reveal" style="margin-top:28px"><a class="link-arrow" href="/marketing#portfolio">See the brand-by-brand breakdown <span>→</span></a></p>
  </div>
</section>

<section class="section" id="results" aria-labelledby="res-h">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow reveal">Results · 2026</p><h2 id="res-h" class="h2 reveal">I don't chase ROAS. I chase new customers.</h2></div>
      <p class="lead reveal">Real numbers from brands I manage today. Names are kept private, the results aren't.</p>
    </div>
    <div class="grid-3 wins">${WINS.map((w, i) => winCard(w, i, esc)).join('\n')}
      <a class="case win win-cta reveal" style="--d:.16s" data-wa="${esc(hire)}" href="#contact">
        <span class="tag">Your brand</span>
        <h3>Want this for your brand?</h3>
        <p>Send me your retailers and monthly budget. I'll reply with the first three things I'd change, free.</p>
        <span class="more">Ask for a free audit <span>→</span></span>
      </a>
    </div>
    <p class="reveal" style="margin-top:36px"><a class="link-arrow" href="/marketing">How I work and what I offer <span>→</span></a></p>
  </div>
</section>

<section class="section ivory" aria-labelledby="q-h">
  <div class="wrap">
    <div class="section-head">
      <div><p class="eyebrow reveal">What people say</p><h2 id="q-h" class="h2 reveal">From people I've worked with</h2></div>
      <a class="link-arrow reveal" href="${esc(settings.linkedin || '#')}" target="_blank" rel="noopener">All recommendations on LinkedIn <span>→</span></a>
    </div>
    <div class="grid-3 quotes">${QUOTES.slice(0, 3).map((q, i) => quoteCard(q, i, esc)).join('\n')}</div>
  </div>
</section>

<section class="section" id="about" aria-labelledby="about-h">
  <div class="wrap split" style="align-items:start">
    <div>
      <div class="headshot reveal"><img src="/images/brand/rashad-headshot-480.webp" width="480" height="480" alt="Portrait of Rashad Nazeer" loading="lazy"></div>
      <div class="chips reveal" style="margin-top:28px">${MARKETS.map((m) => `<span class="chip">${esc(m)}</span>`).join('')}</div>
    </div>
    <div>
      <p class="eyebrow reveal">About</p>
      <h2 id="about-h" class="h2 reveal">Hi, I'm Rashad.</h2>
      <div class="prose reveal" style="margin-top:22px">
        <p>I've run paid media in five markets: Sri Lanka, India, Malaysia and Singapore, Qatar, and now the US. After Qatar I came home to Gelioya, just outside Kandy, to work with fast-moving US brands at Good Peeps. It proved something I care about: you can do world-class work from Sri Lanka.</p>
        <p>The people I work with say the same thing about me: I make complicated marketing simple. That's also why I'm building an AI academy on the side.</p>
      </div>
      <ol class="timeline reveal" style="margin-top:32px">
        ${CAREER.map(([when, role, what]) => `<li><em class="when">${esc(when)}</em><strong>${esc(role)}</strong><span>${esc(what)}</span></li>`).join('\n        ')}
      </ol>
      <p class="eyebrow reveal" style="margin-top:12px">Education &amp; certifications</p>
      <div class="chips reveal" style="margin-top:14px">${CERTS.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
    </div>
  </div>
</section>

<section class="section dark" aria-labelledby="ac-h">
  <div class="wrap split">
    <div>
      <p class="eyebrow reveal">On the side · ${esc(academy)} · Coming soon</p>
      <h2 id="ac-h" class="h2 reveal">I taught my cousin to run his website with AI. No developer.</h2>
      <p class="lead reveal" style="margin-top:18px">He tells the AI what to change, it updates the code on GitHub, and the site goes live. Now I'm turning that into a video course for Sri Lankan business owners, professionals and students.</p>
      <p class="soon-banner reveal">${icon('clock')}<span><strong>Coming soon.</strong> We’re working on the syllabus and the first lessons now.</span></p>
      <div class="btns reveal" style="margin-top:30px">
        <a class="btn btn-gold" data-wa="Hi Rashad, please add me to the ${esc(academy)} waitlist." href="#">Join the waitlist on WhatsApp</a>
        <a class="btn btn-ghost-light" href="/ai-academy">See the course</a>
      </div>
    </div>
    <ul class="checks reveal">
      <li>${icon('check')}<span>Video lessons in English, learn at your pace</span></li>
      <li>${icon('check')}<span>Write, sell and market with ChatGPT, Claude and Gemini</span></li>
      <li>${icon('check')}<span>Build and update your own website, no coding</span></li>
      <li>${icon('check')}<span>Finish by building your own AI personal assistant</span></li>
    </ul>
  </div>
</section>

<section class="section-sm">
  <div class="wrap">
    <div class="cta-band reveal">
      <div><h2>Let's grow your brand.</h2><p>Tell me your retailers and budget on WhatsApp. I'll reply within a day with what I'd do first.</p></div>
      <div class="btns">
        <a class="btn btn-light" data-wa="${esc(hire)}" href="#">WhatsApp me</a>
        ${settings.email ? `<a class="btn btn-ghost-light" href="mailto:${esc(settings.email)}">Email</a>` : ''}
        ${settings.linkedin ? `<a class="btn btn-ghost-light" href="${esc(settings.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}
      </div>
    </div>
  </div>
</section>`,
  };
};
