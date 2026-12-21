export default ({ SITE, icon, ld, crumbsLd, PERSON, settings, esc }) => {
  const name = settings.academy_name || 'Practical AI Academy';
  const price = settings.cohort_price || 'LKR 7,999';
  const modules = [
    ['AI basics that actually matter', 'Know which tool to use and how to ask so the first answer is usable.', ['ChatGPT, Claude and Gemini: what each is good at', 'Prompts that work first time, in plain English', 'Privacy, accuracy and when not to trust the output']],
    ['Write and sell faster', 'Hand off the writing that eats your day.', ['Social posts, offers and ad copy for a month in one sitting', 'Replies to customer messages in your own voice', 'Quotes, proposals and simple contracts']],
    ['Your website, without a developer', 'The exact method I taught my cousin.', ['Build a simple business website by chatting with AI', 'Host it free on GitHub and Cloudflare', 'Change prices, photos and text yourself, any time']],
    ['Numbers and research', 'Make decisions from your data, no formulas needed.', ['Turn sales and expense sheets into clear answers', 'Research competitors, suppliers and prices', 'Summarise long documents and PDFs']],
    ['Automate the repeat work', 'Let AI handle the tasks you do every day.', ['WhatsApp auto-replies and FAQ agents for customers', 'Connect your apps with no-code automations', 'Templates and checklists you reuse every week']],
    ['Build your AI personal assistant', 'Put it all together into one assistant that works for you.', ['Inbox triage and a daily morning brief', 'Reminders, follow-ups and to-do lists that run themselves', 'Your 30-day plan after the course']],
  ];
  const wait = `Hi Rashad, please add me to the ${name} waitlist.`;
  const schema = ld({ '@type': 'Course', name: `${name}: run your business and work with AI`, description: 'A practical video course in English on using ChatGPT, Claude and Gemini to write, sell, build a website, automate work and build your own AI personal assistant. No coding needed.', url: `${SITE}/ai-academy`, provider: PERSON, inLanguage: 'en', offers: { '@type': 'Offer', price: 7999, priceCurrency: 'LKR', availability: 'https://schema.org/PreOrder', url: `${SITE}/ai-academy#join` }, hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' } })
    + crumbsLd([['Home', '/'], ['AI Academy', '/ai-academy']]);
  return {
    title: `${name} (coming soon) — Learn AI for Business in Sri Lanka | Rashad Nazeer`,
    description: 'Coming soon: a practical AI video course for Sri Lankan business owners, professionals and students. Write, sell, build your own website and an AI personal assistant. No coding. Join the waitlist.',
    path: '/ai-academy',
    active: 'ai-academy',
    schema,
    body: `
<section class="page-hero dark">
  <div class="wrap split" style="align-items:start">
    <div>
      <nav class="crumbs reveal" aria-label="Breadcrumb"><a href="/">Home</a> / AI Academy</nav>
      <p class="eyebrow reveal">${esc(name)} · Video course · No coding</p>
      <p class="soon-banner reveal">${icon('clock')}<span><strong>Coming soon.</strong> We’re finishing the syllabus and recording the first lessons.</span></p>
      <h1 class="h1 reveal">Run your business with AI. <em class="accent">No developer needed.</em></h1>
      <p class="lead reveal">Short video lessons that show you how to write, sell, build your own website and automate the boring work with ChatGPT, Claude and Gemini. For business owners, professionals and students in Sri Lanka.</p>
      <ul class="checks reveal" style="margin-top:30px">
        <li>${icon('video')}<span>Video lessons in English, watch at your own pace</span></li>
        <li>${icon('spark')}<span>Six modules, ending with your own AI personal assistant</span></li>
        <li>${icon('calendar')}<span>Not open yet. Join the waitlist for the free intro lesson and the early price.</span></li>
      </ul>
    </div>
    <div id="join" class="form-card reveal" style="--d:.1s">
      <form data-lead="${esc(name)} waitlist (rashadnazeer.lk)">
        <div style="display:grid;gap:8px"><span class="badge">Coming soon · Free to join</span><h2>Be first when it opens</h2><p class="muted" style="font-size:15px">Join the waitlist for the free intro lesson and the early price. No spam.</p></div>
        <label class="field">Name<input name="name" type="text" required autocomplete="name"></label>
        <label class="field">What best describes you?<select name="role" required><option value="">Select</option><option>Business owner</option><option>Office professional</option><option>Marketing or sales</option><option>Student or school leaver</option><option>Other</option></select></label>
        <label class="field">What would you like AI to do for you?<input name="goal" type="text" placeholder="e.g. reply to customers, build my website"></label>
        <button class="btn btn-primary" type="submit">Join on WhatsApp</button>
        <p class="form-note">Opens WhatsApp with your details filled in. Just press send.</p>
      </form>
      <div class="thanks" role="status">
        <span style="width:56px;height:56px;border-radius:50%;background:#E4F1EB;color:var(--emerald);display:grid;place-items:center">${icon('check')}</span>
        <h2>Almost in.</h2>
        <p class="muted">Press send in WhatsApp and you're on the list. I'll message you when the free intro lesson is ready.</p>
        <button class="btn btn-outline btn-sm" type="button" data-reset>Add someone else</button>
      </div>
    </div>
  </div>
</section>

<section class="section-sm ivory" aria-labelledby="status-h">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow reveal">Where we are</p><h2 id="status-h" class="h2 reveal">Work in progress</h2></div><p class="lead reveal">The course isn’t open yet. Here’s what we’re working on now.</p></div>
    <ol class="steps progress reveal" style="--n:3">
      <li class="now"><strong>Syllabus</strong><em class="st">In progress</em><span>Shaping the six modules around what Sri Lankan business owners actually need.</span></li>
      <li><strong>Lessons</strong><em class="st">Next</em><span>Recording short video lessons, templates and the prompt pack.</span></li>
      <li><strong>Launch</strong><em class="st">Coming soon</em><span>Waitlist first, with the free intro lesson and the early price.</span></li>
    </ol>
  </div>
</section>

<section class="section" aria-labelledby="story-h">
  <div class="wrap split">
    <div>
      <p class="eyebrow reveal">Why I'm teaching this</p>
      <h2 id="story-h" class="h2 reveal">My cousin runs his own website now. He's not a developer.</h2>
    </div>
    <div class="prose reveal">
      <p>He wanted to stop paying a web developer for every small change. So I showed him how. At first we built the pages with AI and uploaded them by hand. Now he just tells the AI what to change, it updates the code on GitHub, and the site goes live in a minute.</p>
      <p>That's the whole idea behind ${esc(name)}: practical AI skills that save you money and time this week, not theory. I use the same tools every day running retail media for US brands.</p>
    </div>
  </div>
</section>

<section class="section ivory" aria-labelledby="who-h">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow reveal">Who it's for</p><h2 id="who-h" class="h2 reveal">Built for people with real work to do</h2></div></div>
    <div class="grid-3">
      <div class="card reveal"><span class="icon">${icon('briefcase')}</span><h3 style="font-size:22px">Business owners</h3><p>Answer customers, market your business and run your own website without hiring yet.</p></div>
      <div class="card reveal" style="--d:.06s"><span class="icon">${icon('mail')}</span><h3 style="font-size:22px">Professionals</h3><p>Emails, reports, research and spreadsheets in a fraction of the time.</p></div>
      <div class="card reveal" style="--d:.12s"><span class="icon">${icon('book')}</span><h3 style="font-size:22px">Students &amp; school leavers</h3><p>The AI skills employers now expect, plus CVs and interview prep.</p></div>
    </div>
  </div>
</section>

<section class="section" id="syllabus" aria-labelledby="syl-h">
  <div class="wrap split" style="align-items:start">
    <div><p class="eyebrow reveal">Draft syllabus</p><h2 id="syl-h" class="h2 reveal">Six modules, one real outcome each</h2><p class="lead reveal" style="margin-top:18px">By the end you'll have your own website, a set of reusable templates, and an AI assistant that takes work off your plate.</p><p class="muted reveal" style="margin-top:14px;font-size:15px">We’re still working on the syllabus, so the details may change before launch.</p></div>
    <div class="acc reveal">${modules.map(([t, s, ls], i) => `<details${i === 0 ? ' open' : ''}><summary><span class="wk">Module ${i + 1}</span><span class="t">${t}</span><span class="i" aria-hidden="true"></span></summary><div class="panel"><p>${s}</p><ul>${ls.map((l) => `<li>${l}</li>`).join('')}</ul></div></details>`).join('')}</div>
  </div>
</section>

<section class="section ivory" aria-labelledby="price-h">
  <div class="wrap">
    <div class="section-head"><div><p class="eyebrow reveal">Planned pricing</p><h2 id="price-h" class="h2 reveal">Start free, go deeper when you're ready</h2></div><p class="lead reveal">Nothing to pay yet. Waitlist members get first access and the early price.</p></div>
    <div class="grid-3" style="align-items:stretch">
      <div class="plan reveal"><span class="badge">Coming soon</span><h3>Free intro lesson</h3><span class="amt">Free</span><p class="muted">A short video on the tools and a first win you can use the same day.</p><a class="btn btn-outline" href="#join">Get it first</a></div>
      <div class="plan featured reveal" style="--d:.08s"><span class="badge">Coming soon</span><h3>Full video course</h3><span class="amt">${esc(price)}</span><ul><li>All six modules on video</li><li>Prompt and template pack</li><li>Build your website and AI assistant</li><li>WhatsApp support while you learn</li></ul><a class="btn btn-gold" data-wa="${esc(wait)}" href="#">Get the early price</a></div>
      <div class="plan reveal" style="--d:.16s"><h3>Team workshop</h3><span class="amt">Custom</span><p class="muted">Training for your company, built around your team's work. Priced by group size.</p><a class="btn btn-outline" data-wa="Hi Rashad, I'd like to discuss an AI workshop for my team." href="#">Contact us</a></div>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="faq-h">
  <div class="wrap split" style="align-items:start">
    <div><p class="eyebrow reveal">Questions</p><h2 id="faq-h" class="h2 reveal">Good to know</h2></div>
    <div class="acc faq reveal">
      <details open><summary><span class="t">Do I need to know coding?</span><span class="i" aria-hidden="true"></span></summary><div class="panel"><p>No. If you can use WhatsApp and a web browser, you can follow the course.</p></div></details>
      <details><summary><span class="t">Which tools do I need to pay for?</span><span class="i" aria-hidden="true"></span></summary><div class="panel"><p>You can do almost everything on the free plans of ChatGPT, Claude and Gemini. I'll show you when a paid plan is worth it.</p></div></details>
      <details><summary><span class="t">When does it open?</span><span class="i" aria-hidden="true"></span></summary><div class="panel"><p>Soon. We’re finishing the syllabus and recording the first lessons now. Join the waitlist and you’ll get the free intro lesson and the launch date on WhatsApp first.</p></div></details>
      <details><summary><span class="t">Can you train my team?</span><span class="i" aria-hidden="true"></span></summary><div class="panel"><p>Yes. Message me with your team size and what they work on, and I'll send a custom plan and price.</p></div></details>
    </div>
  </div>
</section>`,
  };
};
