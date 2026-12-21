// Content for portfolio.rashadnazeer.lk — the performance marketing portfolio.
//
// Rules this file follows (from the portfolio master brief, Dec 2026):
// - Client names are anonymised until each client approves. Employers are named.
// - Only numbers backed by a document, a decision log or the 2026 retail media report are shown.
//   Figures that only appear in the CV wait in `pending` until there is proof (never rendered).
// - Planned budgets are labelled as plans, observed ROAS is not called uplift,
//   and whole-event figures are kept apart from campaign results.

export const PF_URL = 'https://portfolio.rashadnazeer.lk';

export const POSITIONING = 'I turn media spend into measurable business growth, combining intent-driven Google Search, audience-led Meta campaigns and disciplined optimisation across international markets.';

export const HERO_STATS = [
  ['5+ yrs', 'in performance marketing'],
  ['$12.67M', 'ad spend managed in 2026 alone'],
  ['7', 'markets: US, Canada, UK, Qatar, India, Malaysia, Singapore'],
  ['15+', 'ad platforms run hands-on, from Meta and Google to Walmart Connect'],
];

export const FILTERS = [
  ['all', 'All work'],
  ['meta', 'Meta Ads'],
  ['google', 'Google Ads'],
  ['b2b', 'B2B & lead gen'],
  ['events', 'Events & registrations'],
  ['commerce', 'Retail & e-commerce'],
];

export const APPROACH = [
  ['Diagnose demand', 'Where the buyers are, what they search for, and what competitors already own.'],
  ['Segment by intent', 'Split audiences and keywords by how close people are to buying, not just who they are.'],
  ['Build the measurement first', 'Tracking, UTMs and conversion goals agreed before a single dollar goes live.'],
  ['Test on purpose', 'One question per test, a fair comparison window, and a decision written down.'],
  ['Move the money', 'Budget follows the strongest signal, usually inside the same total, not on top of it.'],
  ['Report the why', 'What changed, why it worked, and what we do next, in plain language.'],
];

export const CAPABILITIES = [
  ['B2B acquisition', 'Separate funnels for different buyers, first-party data and lookalikes, money that follows cost per qualified lead.', ['b2b-exhibition', 'search-and-leads']],
  ['Event and consumer registrations', 'Selling against a deadline: audience by recency, prospecting early, conversion near the date.', ['meta-event-sales', 'b2b-exhibition']],
  ['Enterprise paid search', 'Share-of-search diagnosis, product-level structure, bilingual ads, brand protection.', ['google-search-banking', 'search-and-leads']],
  ['Qualified lead generation', 'Optimising for lead quality, not the cheapest form fill.', ['search-and-leads', 'b2b-exhibition']],
  ['Retail media and e-commerce', 'Revenue efficiency, new-to-brand growth and pacing across marketplaces and retailers.', ['retail-media', 'ecommerce']],
];

export const CAREER = [
  ['Dec 2025 – now', 'Senior Retail Media Account Manager', 'Good Peeps · US (remote)', 'US consumer brands across Walmart Connect, Instacart, Roundel, Amazon, Kroger, DoorDash, Criteo and Sam’s Club. Budgets, pacing, bids, keywords, reporting.'],
  ['May – Nov 2025', 'Digital Lead', 'Publicis Media · Qatar', 'Media strategy for a leading Qatari bank and an international exhibition. Google, Meta, LinkedIn, TikTok and programmatic. Led a team of three specialists.'],
  ['Nov 2024 – Apr 2025', 'Performance Marketing Specialist', 'Surge Global · US, Canada, UK', 'Paid social and search for an international race series. Retargeting, creative tests, market-level budget decisions, GA4.'],
  ['Dec 2023 – Nov 2024', 'Campaign Manager', 'GroupM · Sri Lanka', 'Google Search and Meta for brands in India. Search restructuring and lead generation. Supervised two marketers.'],
  ['Feb 2022 – Dec 2023', 'Senior Performance Marketing Officer', 'ADA Digital (Axiata Group) · Malaysia & Singapore', 'E-commerce on Shopee, Lazada and Google Shopping, plus paid social and Meta lead generation.'],
  ['2019 – 2020', 'Internships', 'Dialog Axiata · Surge Global', 'Campaign analytics at Sri Lanka’s largest telco, then SEO strategy for a SaaS brand.'],
];

// Certifications, as listed on LinkedIn (Dec 2026). `url` is the public credential page.
// logo: official badge art (badge), issuer logo (logo) or letters (mono). Files in public/images/certs/.
export const CREDENTIALS = [
  { name: 'Meta Certified Media Buying Professional', issuer: 'Meta', badge: 'meta-media-buying.png', url: 'https://www.credly.com/badges/a29c77c5-6c3d-45d9-add6-e73077763702' },
  { name: 'Meta Certified Media Planning Professional', issuer: 'Meta', badge: 'meta-media-planning.png', url: 'https://www.credly.com/badges/ff2a529f-2e88-43df-9a39-ec41805cca7c' },
  { name: 'Meta Certified Discovery Commerce Specialist', issuer: 'Meta', badge: 'meta-discovery-commerce.png', url: 'https://www.credly.com/badges/a33cff91-385c-4cb2-a2a2-937ba8f5ce72' },
  { name: 'Google Digital Marketing & E-commerce Certificate', issuer: 'Google · Coursera', badge: 'google-digital-marketing.png', url: 'https://www.credly.com/badges/cd07fc05-93de-4411-9fe3-27cfe0920cc0' },
  { name: 'Ask Questions to Make Data-Driven Decisions', issuer: 'Google Career Certificates', logo: 'google-g.svg', url: 'https://www.coursera.org/account/accomplishments/certificate/CGUZKSV64SFV' },
  { name: 'TikTok Media Buying', issuer: 'TikTok', logo: 'tiktok.svg', url: 'https://tiktok.credential.net/220c3816-e5b9-44a5-8486-649e8344cff8?key=456897f6cef42b61cb541d1fd58b2a340c4ce7ba8e2fa21ab8a79da8924aea39' },
  { name: 'PPC Power Play Course', issuer: 'AdVenture Media', mono: 'AM', url: 'https://app.kajabi.com/certificates/b8d9058f' },
  { name: 'Advanced Google Ads', issuer: 'LinkedIn Learning', logo: 'linkedin.svg', url: 'https://www.linkedin.com/learning/certificates/981d18b68b9a1af2222f5966aa35debd8333fbc04d5381defa54f002663c2628/' },
  { name: 'Google Ads Essential Training', issuer: 'LinkedIn Learning', logo: 'linkedin.svg', url: 'https://www.linkedin.com/learning/certificates/0e35390be2161cd7d1d3856c1aa37da69b3d39efe6022a7aa5ccf6395338136d/' },
  { name: 'Google Analytics 4 (GA4) Essential Training', issuer: 'LinkedIn Learning', logo: 'linkedin.svg', url: 'https://www.linkedin.com/learning/certificates/6564cb639ea7675a41c0778769a601ee2d9338f4b4a8c467805fa7075795ac67/' },
  { name: 'Advertising on LinkedIn', issuer: 'LinkedIn Learning', logo: 'linkedin.svg', url: 'https://www.linkedin.com/learning/certificates/638887d904b4490ba894cf8b59221c15850902127a4966c3cfc14d8bb51ffaa7/' },
];

export const EDUCATION = 'BBA, Business Analytics · SLIIT';

export const TOOLS = ['GA4', 'Google Tag Manager', 'Looker Studio', 'Microsoft Clarity', 'Hotjar', 'Mixpanel', 'Power BI', 'Excel', 'SQL', 'Cohort and funnel analysis', 'A/B testing'];
export const LANGUAGES = ['English', 'Tamil', 'Sinhala'];

// ---------------------------------------------------------------------------
// Case studies. Order = order on the page.
// `visuals` keys are rendered by src/portfolio.mjs.
// ---------------------------------------------------------------------------
export const CASES = [
  {
    slug: 'b2b-exhibition',
    no: '01',
    tags: ['b2b', 'events', 'meta'],
    client: 'International travel trade exhibition, Doha',
    employer: 'Publicis Media Qatar',
    role: 'Digital Lead',
    period: 'Oct – Nov 2025',
    market: 'Qatar and the Middle East',
    platforms: ['Meta', 'LinkedIn', 'YouTube', 'DV360', 'TikTok', 'Snapchat'],
    objective: 'Exhibitor leads (B2B) and visitor registrations',
    title: 'Two funnels for one event: exhibitors and visitors',
    card: 'A trade show sells to two buyers at once. I planned exhibitor acquisition and visitor registration as separate funnels, then moved money to the lowest-cost channel mid-flight.',
    summary: 'A trade show sells two things at once: stands to exhibitors and a reason to attend to visitors. I planned them as two acquisition journeys, each with its own audiences, channel mix, landing page and goal, then moved budget mid-flight toward the channel bringing in leads at the lowest cost.',
    big: ['2', 'separate funnels, each with its own goal'],
    stats: [
      ['2', 'funnels: exhibitor leads and visitor registrations'],
      ['6', 'channels, led by Meta at 45–50% of each plan'],
      ['$817', 'moved mid-flight to the lowest cost-per-lead channel'],
    ],
    challenge: [
      'An exhibition only works when both sides show up. Exhibitors book stands because they expect to meet buyers. Visitors register because the right companies will be there. If one side is weak, the other is hard to sell.',
      'The brief: bring back past exhibitors, find new ones, and grow visitor registrations, on a fixed media budget and a fixed date.',
    ],
    insight: [
      'Treat it as two businesses. Exhibitor acquisition is B2B lead generation: a small, valuable audience, a slower decision and a booking enquiry at the end. Visitor acquisition is closer to consumer sign-up: a large audience, a quick decision and a registration form.',
      'One blended campaign would drift toward the cheaper conversion and starve the more valuable one. So each side got its own plan, budget, landing page and success measure.',
    ],
    approach: 'Two lanes, planned in sequence: exhibitors first in October, visitors in November ahead of the 24–26 November show. Both used what the previous edition had taught us about audiences.',
    execution: [
      'Every ad carried UTM tags, with traffic ads and lead ads kept apart, so GA4 and the registration report could show cost per lead by channel.',
      'Retargeting and lookalike audiences had their own budget lines, so prospecting couldn’t quietly eat them.',
      'When Facebook came in at the lowest cost per lead in the visitor phase, money moved to it: $200 from TikTok, then $617 of LinkedIn budget that was still unspent.',
    ],
    outcome: 'The 2025 show grew on the year before. The organizer reported 11,851 visitors and 314 exhibiting companies from 65 countries, and 91% of exhibitors met their targets. These are whole-event figures from every source, not paid media alone, so they sit apart from campaign results here.',
    relevance: 'Any business with two sides to sell (marketplaces, conferences, recruitment, franchise sales) can use the same model: separate funnels, separate goals, and budget that follows cost per qualified lead rather than reach.',
    visuals: ['lanes', 'mix', 'moves', 'event'],
    data: {
      lanes: [
        {
          name: 'Exhibitors', kind: 'B2B acquisition', when: 'October 2025',
          audience: ['Past exhibitor database, to win rebookings', 'Lookalikes built from past exhibitors', 'The best 2024 segments, replicated', 'Broad prospecting to find new companies'],
          channels: 'Meta and LinkedIn for leads; YouTube and programmatic for awareness',
          goal: 'Qualified stand enquiries on the booking page',
        },
        {
          name: 'Visitors', kind: 'Registrations', when: 'November 2025',
          audience: ['Learnings from the previous edition', 'Broad prospecting for trade and professional visitors', 'Retargeting people who had already shown interest'],
          channels: 'Meta, LinkedIn, TikTok, Snapchat and programmatic',
          goal: 'Registrations on a dedicated visitor landing page',
        },
      ],
      mix: {
        caption: 'Share of each planned media budget (about US$16.4K per phase, gross). Plans, not final spend.',
        cols: ['Exhibitor plan', 'Visitor plan'],
        rows: [
          ['Meta (Facebook + Instagram)', 45, 50],
          ['LinkedIn', 20, 15],
          ['Programmatic (DV360)', 25, 15],
          ['YouTube', 10, 0],
          ['TikTok', 0, 10],
          ['Snapchat', 0, 10],
        ],
      },
      moves: [
        { from: 'TikTok', to: 'Facebook', amt: '$200', why: 'GA4 and the registration report showed Facebook bringing in registrations at a lower cost per lead.' },
        { from: 'LinkedIn (unspent)', to: 'Facebook + Instagram', amt: '$617', why: 'Remaining LinkedIn budget moved to the channel already proving cheapest, rather than spent for the sake of it.' },
      ],
      event: {
        title: 'The event, as reported by the organizer',
        note: 'Whole-event totals from all sources, not only paid media.',
        stats: [['11,851', 'visitors in 2025, up from 10,678+ in 2024'], ['314', 'exhibiting companies'], ['65', 'participating countries'], ['91%', 'of exhibitors met their targets']],
      },
    },
    evidence: 'Source: the 2025 exhibitor and visitor media plans and their optimisation notes, plus the organizer’s published 2025 and 2024 figures. Client name withheld.',
    pending: ['Campaign-attributed registrations (recalled ~2,500 in 2024 → ~4,500 in 2025) and stand bookings: need the final campaign report before publishing.'],
  },
  {
    slug: 'meta-event-sales',
    no: '02',
    tags: ['meta', 'events'],
    client: 'International obstacle-race and trail series',
    employer: 'Surge Global',
    role: 'Performance Marketing Specialist',
    period: 'Nov 2024 – Apr 2025',
    market: 'United States, Canada, United Kingdom',
    platforms: ['Meta', 'TikTok', 'Google Search', 'GA4'],
    objective: 'Event ticket sales at an efficient ROAS',
    title: 'Scaling the audiences that showed purchase intent',
    card: 'Many race weekends, three countries, one fixed budget. I moved Meta money audience by audience toward the strongest purchase signal, without adding spend.',
    summary: 'Many race weekends across three countries, each with its own date, budget and audience. On Meta I judged every event and every audience on its own recent returns, moved money toward the people most likely to buy, and shifted from prospecting to conversion as race day got close.',
    big: ['16.15×', 'ROAS on a past-racer lookalike, so it got more budget'],
    stats: [
      ['16.15×', 'ROAS on a 1% past-racer lookalike (Canada, 7 days)'],
      ['4.99× vs 0.94×', 'recent vs older website visitors (14 days)'],
      ['$0', 'added budget: every move was a reallocation'],
    ],
    challenge: [
      'Many live events at once, each with a sell-by date. Prospecting and purchase campaigns competing for the same money. Returns that varied a lot from one audience to the next.',
      'The job wasn’t to spend more. It was to sell registrations at an efficient cost and pace each budget against its event date.',
    ],
    insight: [
      'No single rule worked across events. Sometimes recent website visitors beat older ones by five times. Sometimes a lookalike of past racers beat retargeting. And close to race day, money spent building audiences was worth less than money spent closing sales.',
      'So I read each event and each audience on its own, on a short window, and rebalanced inside the budget the event already had.',
    ],
    approach: 'Look at audience-level ROAS over a recent window (7 or 14 days). Move a fixed amount a day from the weaker audience to the stronger one. Keep the event’s total flat. Near the deadline, pause prospecting and fund the purchase campaign.',
    execution: [
      'Prospecting and purchase campaigns per event, each with its own audiences and budget.',
      'Retargeting split by recency (14-day, 8+ day, 180-day visitors) so fresh intent wasn’t averaged away by old visitors.',
      'Lookalikes built from past racers and past participants, tested against retargeting on the same campaign.',
      'Decisions logged with the evidence, the window and the change, so the next review could check them.',
    ],
    outcome: [
      'Budget moved toward the audiences with proven purchase intent at no extra cost. The table below is the decision log from one review day, 27 February 2025.',
      'The screenshots after it come from the ad accounts I worked in. They show the scale this ran at: $1.15M of Meta spend on the US account from 1 January to 15 April 2025, returning 3.37× in purchase value.',
    ],
    shots: [
      { src: 'spartan-us-2025.jpg', h: 730, wide: true, title: 'Meta Ads Manager · US account · 1 Jan – 15 Apr 2025', caption: '$1,150,921 spent across the account’s campaigns: 27,537 purchases, $3,880,991 in purchase value, 3.37× purchase ROAS overall.' },
      { src: 'spartan-us-retargeting.jpg', h: 601, wide: true, title: 'Meta Ads Manager · US retargeting campaign · 24 Mar – 22 Apr 2025', caption: 'One retargeting campaign split into ad sets by age group and recency (7-day and 8+ day visitors), plus a pass-holder lookalike, the email list and social engagers: 3,116 purchases, $389,659 in purchase value, 12.86× ROAS. Retargeting returns run high because these people already know the brand.' },
      { src: 'spartan-ca-30d.jpg', h: 738, title: 'Meta Ads Manager · Canada · 24 Mar – 22 Apr 2025', caption: '$10,213 spent, 477 purchases, $66,522 in purchase value, 6.51× ROAS.' },
      { src: 'spartan-uk-30d.jpg', h: 744, title: 'Meta Ads Manager · United Kingdom · 24 Mar – 22 Apr 2025', caption: '£10,066 spent, 361 purchases, 3.11× purchase ROAS.' },
      { src: 'spartan-tiktok-30d.jpg', h: 677, title: 'TikTok Ads Manager · US · 24 Mar – 22 Apr 2025', caption: '$4,208 spent on three active campaigns: 111 conversions and $13,018 in website order value, about 3.1×.' },
    ],
    relevance: 'Anyone selling against a deadline (events, launches, seasonal sales, course intakes) has the same problem. Read intent by audience and recency, and move money while it still matters.',
    visuals: ['pairs', 'log'],
    data: {
      pairs: [
        {
          title: 'Canada national campaign', window: 'Previous 7 days · ROAS',
          bars: [['1% lookalike of past racers', 16.15, true], ['Retargeting, 8+ day visitors', 5.17, false]],
          move: 'Lookalike $30 → $50 a day. Retargeting $70 → $50 a day. Same total.',
        },
        {
          title: 'Trail series retargeting', window: 'Previous 14 days · ROAS',
          bars: [['Website visitors, last 14 days', 4.99, true], ['Website visitors, last 180 days', 0.94, false]],
          move: 'Recommended moving $10 a day to the 14-day audience.',
        },
      ],
      log: [
        ['Canada national campaign (7 days)', 'Past-racer lookalike 16.15× vs retargeting 5.17×', 'Lookalike $30 → $50/day, retargeting $70 → $50/day', 'More money on the stronger audience, same total'],
        ['Trail series retargeting (14 days)', '14-day visitors 4.99× vs 180-day visitors 0.94×', 'Recommended $10/day move to 14-day visitors', 'Recent intent converts; stop paying for stale visitors'],
        ['Two US regional events (7 days)', 'Past participants and engagers 10.96× and 4.64×; 180-day visitors 6.91× and 0×', '$10/day moved to engagers within each event', 'Each event keeps its budget, the stronger group gets more of it'],
        ['Local event, close to race day (14 days)', 'Website visitors out-returned past participants', 'Paused interest prospecting; visitor purchase campaign $10 → $30/day', 'Near the deadline, capture intent instead of building awareness'],
      ],
    },
    evidence: 'Sources: the account’s ad optimisation log, entries dated 27 February 2025, and Meta and TikTok Ads Manager screenshots (dates on each). ROAS in the log is what each audience showed before the change, over the stated window. It explains the decision; it is not a before-and-after uplift. Screenshot figures are the platforms’ own attributed purchase values. Client name, account IDs and campaign names withheld.',
    pending: ['CV: USD 3–4M budgets, 75% on Meta, 4× ROAS improvement: confirm period, base and end ROAS before publishing.', 'Not used: 2024 full-year US screenshot (mostly before Nov 2024 start) and the sister-brand US account screenshot.'],
  },
  {
    slug: 'google-search-banking',
    no: '03',
    tags: ['google', 'b2b'],
    client: 'A leading bank in Qatar',
    employer: 'Publicis Media Qatar',
    role: 'Digital Lead',
    period: 'May – Nov 2025',
    market: 'Qatar',
    platforms: ['Google Search', 'GA4', 'Meta', 'Programmatic'],
    objective: 'Qualified leads for loans, cards, accounts and digital banking',
    title: 'A search strategy to close a share-of-search gap',
    card: 'The bank had a smaller share of banking searches than its main rival. I diagnosed the gap and built a bilingual Google Search plan split by product intent.',
    summary: 'The bank was getting a smaller share of banking searches than its main competitor. I diagnosed the gap, then proposed a bilingual Google Search structure that follows how people shop for loans, cards and accounts, with the budget split by intent.',
    big: ['13.8 pts', 'share-of-search gap to the market leader'],
    stats: [
      ['25.3%', 'the bank’s share of search'],
      ['39.1%', 'the leading competitor’s share'],
      ['QAR 200K', 'media plan I built for the bank’s app campaign'],
    ],
    challenge: [
      'Turn banking search demand into qualified leads for loans, cards, savings and digital services. Protect the brand’s own searches. Win more of the high-intent prospects who were comparing banks.',
    ],
    insight: [
      'Our research put the bank at 25.3% share of search against 39.1% for the leading competitor, a gap of 13.8 points. That told us where demand was leaking.',
      'Banking searches split by product and by language. Someone looking for a salary-transfer loan in Arabic needs a different ad and page from someone comparing travel cards in English. One broad campaign can’t answer both well, so the structure had to follow the product a person is looking for.',
    ],
    approach: 'Eight budget pillars, each with a clear job: protect the brand, capture product demand, intercept competitor searches, re-engage past visitors, and keep a reserve for seasonal spikes.',
    execution: [
      'Ad groups mapped to the website’s product pages, so every search lands on the most relevant page.',
      'Arabic and English ads and assets, brand misspellings included.',
      'Competitor-switch terms answered with compliant value messages.',
      'RLSA to re-engage past website visitors, and match-type tests to control cost.',
    ],
    outcome: 'Alongside search, I created media plans for the bank’s campaigns, including a QAR 200K plan for its mobile app (July – December 2025), a telecom partner offer, a cinema partnership and a digital services launch. This case shows the diagnosis, the structure and the plans. The Google Ads screenshot below shows the structure live in Q3 2025: campaigns split by product, brand and generic terms separated, and competitor-switch campaigns running. The strongest brand and product campaigns reached 17–25% click-through at $0.04–$0.19 a click.',
    shots: [
      { src: 'bank-search-q3.jpg', h: 843, wide: true, title: 'Google Ads · search campaigns · Q3 2025', caption: 'Campaigns by product (accounts, loans, cards, mortgages, insurance), with brand and generic terms split and competitor-switch campaigns running. Interaction rate is click-through for search. The quarter comes from the campaign names; the date range isn’t visible in the capture.' },
    ],
    relevance: 'Any business with several products and competitors bidding on the same searches can use this: protect brand terms, split by product intent, speak the customer’s language, and keep money back for demand spikes.',
    visuals: ['sos', 'alloc', 'steps'],
    data: {
      sos: [['Leading competitor', 39.1, false], ['The bank', 25.3, true]],
      alloc: [
        ['Loans', 20, 'Personal, salary-transfer and auto loan demand'],
        ['Brand protection', 15, 'Always-on brand coverage, Arabic and English, misspellings'],
        ['Cards', 15, 'Cashback, travel and premium card benefits'],
        ['Digital banking', 10, 'App and online account opening'],
        ['Competitor interception', 10, 'Switch-intent searches, compliant value messages'],
        ['RLSA', 10, 'Re-engaging past website visitors'],
        ['Always-on retargeting', 10, 'Reinforcement across touchpoints'],
        ['Seasonal reserve', 10, 'Demand spikes and the promotions calendar'],
      ],
      steps: [
        ['Discover', 'Keywords, ad copy and UTMs per product'],
        ['Set up', 'Campaign build and conversion tracking'],
        ['Test', 'CTR, CPC and quality score tests'],
        ['Scale', 'Optimise and scale what works'],
      ],
    },
    evidence: 'Sources: my June 2025 search strategy proposal, the bank’s campaign tracker and a Google Ads screenshot of Q3 2025 campaigns. Share of search is a historical benchmark used for diagnosis, not a campaign result. Budget split is the proposed plan. Click-through and cost per click are per campaign, not an account total. Client and competitor names withheld.',
    pending: ['Google Ads screenshot shows no conversions or account totals; add CPL/leads if a report is available.'],
  },
  {
    slug: 'retail-media',
    no: '04',
    tags: ['commerce'],
    client: '9 US consumer brands',
    employer: 'Good Peeps',
    role: 'Senior Retail Media Account Manager',
    period: 'Dec 2025 – now',
    market: 'United States and Canada',
    platforms: ['Walmart Connect', 'Instacart', 'Roundel', 'Amazon', 'Kroger', 'DoorDash', 'Criteo', 'Sam’s Club', 'Ibotta', 'H-E-B', 'Gopuff'],
    objective: 'Attributed sales, new-to-brand customers and on-target pacing',
    title: '$12.67M in retail media, managed for new customers',
    card: 'Nine US consumer brands on 11 retail networks in 2026: $33.04M in attributed sales at 2.84× ROAS, with 38% from new-to-brand customers.',
    summary: 'In 2026 I managed $12.67M of retail media for nine US consumer brands across 11 retail networks. The goal was never ROAS on its own: it was new customers, total sales and budgets that land on target every month.',
    big: ['$33.04M', 'attributed sales at 2.84× blended ROAS'],
    stats: [
      ['$12.67M', 'ad spend managed (Jan 1 – Dec 3, 2026)'],
      ['$33.04M', 'attributed sales, 2.84× blended ROAS'],
      ['38%', 'of sales from new-to-brand customers ($12.0M)'],
    ],
    challenge: [
      'Each brand sells across many retailers, each with its own ad platform, reporting and attribution. Budgets have to pace monthly, and clients want growth, not just efficient-looking numbers on customers they already had.',
    ],
    insight: [
      'A very high ROAS on a capped budget usually means the brand is only selling to people who would have bought anyway. New-to-brand share, units and total sales show whether the media is actually growing the business.',
    ],
    approach: 'Search first on the biggest shelves, where shoppers already have intent. Then expand to offers, quick commerce and regional grocers once search is saturated. Move from branded to category and competitor terms, and track new-to-brand next to sales.',
    execution: [
      'Weekly rhythm on bids, keywords, placements and negatives; budgets confirmed before every month.',
      'Auto campaigns cut back where they kept selling to existing buyers; manual campaigns funded instead.',
      'Promo and budget tests built with phases and a baseline, so the lift shows on total sales, not only ad sales.',
    ],
    outcome: 'Five examples from the year, with the reasoning behind each.',
    relevance: 'The same discipline applies on any platform: decide what growth means before you optimise, pace to the plan, and prove lift on the whole business.',
    visuals: ['wins', 'networks', 'brands'],
    evidence: 'Source: retailer ad platform reporting, Jan 1 – Dec 3, 2026. Sales and new-to-brand as attributed by each retailer. ROAS excludes channels that don’t report sales (e.g. Ibotta). Brand names withheld.',
    pending: [],
  },
  {
    slug: 'search-and-leads',
    no: '05',
    tags: ['google', 'meta', 'b2b'],
    client: 'Brands in India, incl. a luxury brand and a health programme',
    employer: 'GroupM Sri Lanka',
    role: 'Campaign Manager',
    period: 'Dec 2023 – Nov 2024',
    market: 'India',
    platforms: ['Google Search', 'Meta'],
    objective: 'Search efficiency and qualified leads',
    title: 'Search restructuring and lead quality',
    card: 'A campaign restructure that cut CPC by 12% on budgets above INR 1M a month, and Meta lead generation judged on lead quality rather than cost per lead.',
    summary: 'At GroupM I ran Google Search and Meta for brands in India. Two kinds of work: restructuring search accounts so money follows intent, and building lead generation that is judged on the quality of the lead, not just its price.',
    big: ['−12%', 'cost per click after a search restructure'],
    stats: [
      ['−12%', 'CPC after a Google Search restructure'],
      ['INR 1M+', 'monthly budgets on Google Search'],
      ['+20%', 'Meta reach from new audience segments'],
    ],
    challenge: [
      'Search: with budgets above INR 1M a month, small inefficiencies cost real money. The aim was lower cost per click and better returns without losing volume.',
      'Lead generation: a women’s health programme needed more people who were actually eligible and interested, not just more form fills.',
    ],
    insight: [
      'Cheap clicks and cheap leads are not the goal. A tighter search structure lowers cost because each search meets one relevant ad and page. A lead form that qualifies people costs more per lead but less per useful lead.',
    ],
    approach: 'Search: rebuild campaigns around intent, then A/B test landing pages and creative. Lead generation: design the funnel around qualification, supported by content and email follow-up.',
    execution: [
      'Search campaigns restructured around intent.',
      'Landing page and creative A/B tests, one variable at a time.',
      'New Meta audience segments opened to grow reach without raising cost.',
      'Paid social supported by content and email, with lead quality, not just volume, as the measure.',
    ],
    outcome: 'The restructure cut CPC by 12% on budgets above INR 1M a month, and new audience segments lifted Meta reach by 20%.',
    relevance: 'Useful for any account that has grown messy over time, and for any lead-gen programme where sales says the leads are poor.',
    visuals: [],
    evidence: 'Figures as previously published on rashadnazeer.lk. Client names withheld; no health information is shared.',
    pending: ['CV: luxury brand ROAS improved 150% (= 2.5× baseline) via search restructure and landing-page tests: need before/after export.', 'CV: +40% qualified leads on an INR 500K Meta programme: need definition of qualified lead, baseline and period.'],
  },
  {
    slug: 'ecommerce',
    no: '06',
    tags: ['commerce', 'google'],
    client: 'Global footwear brand and e-commerce clients',
    employer: 'ADA Digital (Axiata Group)',
    role: 'Senior Performance Marketing Officer',
    period: 'Feb 2022 – Dec 2023',
    market: 'Malaysia and Singapore',
    platforms: ['Shopee', 'Lazada', 'Google Shopping', 'Meta'],
    objective: 'Marketplace sales and revenue',
    title: 'Marketplace and shopping growth in Southeast Asia',
    card: 'A global footwear brand reached #2 in work footwear on Shopee during the 3.3 Mega Sale, and Google Shopping ROAS rose 30% while revenue grew 25%.',
    summary: 'At ADA I ran e-commerce campaigns across Shopee, Lazada and Google Shopping for brands in Malaysia and Singapore, plus paid social and Meta lead generation. The work was about winning big sale days and keeping returns high as spend grew.',
    big: ['#2', 'best-selling work footwear on Shopee, 3.3 Mega Sale'],
    stats: [
      ['#2', 'best-selling work footwear, Shopee 3.3 Mega Sale (MY & SG)'],
      ['+30%', 'Google Shopping ROAS, holding above 6×'],
      ['+25%', 'Google Shopping revenue'],
    ],
    challenge: [
      'Marketplace sale days are crowded and short. Brands compete for the same search slots, and money spent too early or too late is wasted.',
    ],
    insight: [
      'On marketplaces, onsite search and discovery placements decide who wins a sale day. On Google Shopping, feed quality and product-level bidding decide whether growth stays profitable.',
    ],
    approach: 'Plan around the marketplace calendar, fund onsite search and discovery ahead of the peak, and grow Google Shopping only as fast as returns allow.',
    execution: [
      'Shopee and Lazada onsite search and discovery campaigns timed to mega sale days.',
      'Google Shopping scaled with ROAS as the guardrail, so growth stayed profitable.',
      'Paid social and Meta lead generation alongside, with customer insights fed back into targeting.',
      'Fast performance reporting so clients could act during the sale, not after it.',
    ],
    outcome: 'The footwear brand ranked #2 in work footwear in Malaysia and Singapore during the 3.3 Mega Sale. On Google Shopping, ROAS rose 30% and revenue 25%, with ROAS held above 6×.',
    relevance: 'The same playbook fits any brand selling on marketplaces or Google Shopping: plan to the calendar, win onsite search, and bid by product.',
    visuals: [],
    evidence: 'Figures as previously published on rashadnazeer.lk. Client names withheld.',
    pending: ['CV: 95% client retention and reports within 24 hours: need numerator, denominator and dates.'],
  },
];
