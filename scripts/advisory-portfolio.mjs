const downloads = 'assets/downloads/';
const cases = [
  {
    id: 'relocation', title: 'Headquarters relocation', label: 'Corporate finance · 2026',
    context: 'The internship project assessed whether relocating the corporate office made strategic and financial sense.',
    methodology: 'Compared sites with weighted criteria, evaluated lease terms, and built a discounted cash-flow model.',
    output: 'Presented a site comparison, lease evaluation, and financial business case to management.',
    impact: 'Management approved the business case following cross-functional alignment, as documented in the CV.',
    link: 'case-study.html', linkLabel: 'Read the existing case study',
  },
  {
    id: 'upi', title: 'UPI across borders', label: 'MBA team research · 2026',
    context: 'The team examined why an instant payment system that scaled in India faces additional friction abroad.',
    methodology: 'Combined a 210-person Goa survey with secondary data and a review of payment corridors and regulation.',
    output: 'The presentation records that 184 of 210 respondents used UPI. The report identified regulatory alignment and commercial incentives as barriers to expansion.',
    impact: 'The study proposed interoperable payment rails and compatible identity checks. The survey covers Goa and the regression uses few observations.',
    link: downloads + 'india-upi-research.pdf', linkLabel: 'Read the companion paper (PDF)',
  },
  {
    id: 'nepse', title: 'What moves the NEPSE index?', label: 'Capital markets research · 2024',
    context: 'The paper examined how the NEPSE index moved alongside major Nepalese macroeconomic variables.',
    methodology: 'Compared the index with output, prices, interest rates and other macroeconomic series through correlation and regression.',
    output: 'GDP showed a strong, statistically significant positive relationship with the index in the study.',
    impact: 'The results put domestic growth on the NEPSE monitoring list. The observed relationship is specific to the study sample.',
    link: downloads + 'nepse-index-macroeconomic-variables.pdf', linkLabel: 'Read the NEPSE paper (PDF)',
  },
  {
    id: 'pricing', title: 'Beverage pricing across Nepal and India', label: 'Independent cross-border research · 2026',
    context: 'The paper compared like-sized Coca-Cola products in Nepal and India at sampled prices from May 2026.',
    methodology: 'Converted Indian prices to NPR and assessed the roles of taxation, production scale and distribution.',
    output: 'The 250 mL sample was NPR 50 in Nepal versus NPR 32 in India after conversion. The 2.25 L sample was NPR 270 versus NPR 160.',
    impact: 'The analysis identified input duties and tariff access as areas for policy review. The prices reflect a dated sample.',
    link: downloads + 'coca-cola-nepal-india-pricing-white-paper.pdf', linkLabel: 'Read the pricing white paper (PDF)',
  },
];
const services = [
  ['valuation', 'Financial Modeling & Valuation', 'DCF, comparable-company analysis, and sensitivities with clear assumptions and an auditable model.'],
  ['cfo', 'Fractional CFO Advisory', 'Project-based support for cash-flow forecasts, budgets, KPI reporting, and management decision materials.'],
  ['cross-border', 'Cross-Border India–Nepal Analysis', 'Compare pricing, FX exposure, trade costs, and market conditions for a defined business question.'],
  ['macro', 'Custom Macro Briefings', 'Focused notes on policy, market developments, and the indicators that matter to your decision.'],
];
const encode = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export function executiveNavigation(header, page) {
  const home = page === 'index.html' ? '' : '/';
  const hub = page === 'finance-hub.html' ? '' : 'finance-hub.html';
  const advisory = page === 'advisory.html' ? '' : 'advisory.html';
  const chevron = '<svg class="exec-chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const groups = [
    ['home', 'Home', [
      [home + '#home', 'Overview'], [home + '#selected-work', 'Selected Work'],
      [advisory || '#main', 'Advisory &amp; Services'], [home + '#macro-brief-signup', 'Weekly Macro Brief'],
    ]],
    ['about', 'About', [
      [home + '#home', 'Home'], [home + '#about', 'About'], [home + '#journey', 'My Journey'],
      [home + '#research', 'Research &amp; Writing'], [home + '#toolkit', 'Toolkit'],
    ]],
    ['financial-hub', 'Financial Hub', [
      [hub + '#global-markets', 'Markets'], [hub + '#financial-tools', 'Tools'], [hub + '#research', 'Guides'],
    ]],
  ];

  const items = groups.map(([key, title, links]) =>
    `<details class="exec-group" name="primary-navigation">
      <summary aria-controls="exec-${key}">${title}${chevron}</summary>
      <ul class="exec-submenu" id="exec-${key}">
        ${links.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}
      </ul>
    </details>`).join('');

  return header.replace('href="#home"', `href="${home}#home"`).replace(/(<nav id="site-links"[^>]*>)[\s\S]*?(<\/nav>)/, (_, open, close) =>
    open.replace('id="site-links"', 'id="site-links" class="exec-navigation"') + `
    <div class="exec-items">
      ${items}
      <a class="exec-contact" href="${home}#contact">Contact</a>
    </div>
    <div class="exec-booking">
      <a class="exec-book" href="${advisory}#advisory-booking">Schedule Consultation</a>
    </div>` + close);
}

export const marketThesis = `<article class="card advisory-thesis" aria-labelledby="current-thesis-title">
  <h3 id="current-thesis-title">Current Market Thesis</h3>
  <p class="advisory-meta"><time datetime="2026-12-07">7 December 2026</time> · India, Nepal and the United States</p>
  <p>India and Nepal enter December with different funding conditions. The <a href="https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116">RBI raised its repo rate by 50 basis points to 6.00%</a> and retained its tightening stance. The <a href="https://www.nrb.org.np/contents/uploads/2026/11/Monetary_Policy_83_84_Q1_Review.pdf#page=5">NRB held its policy rate at 4.25%</a> and reported reserves covering 17.2 months of goods and services imports at mid-October. For businesses operating across the border, model financing costs by country and stress-test margins against higher Indian input costs.</p>
  <p>The <a href="https://www.federalreserve.gov/newsevents/pressreleases/monetary20261028a.htm">Fed held its 3.75–4.00% target range in October</a>. The <a href="https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm">8–9 December FOMC meeting</a> is the next test for dollar funding assumptions. The UPI research adds a practical distinction for India–Nepal operations. Payment interoperability can help settlement, while compliance costs and commercial incentives still shape what users pay.</p>
  <h4>Key Takeaways</h4>
  <ul>
    <li><strong>India:</strong> Test borrowing and working capital against tighter credit conditions.</li>
    <li><strong>Nepal:</strong> Track import costs, credit growth, and how the INR–NPR peg transmits changes from India.</li>
    <li><strong>USA:</strong> Update dollar and discount-rate scenarios after the December Fed decision.</li>
  </ul>
</article>`;

export function selectedWork() {
  const cards = cases.map(item => `<article class="card">
    <p class="advisory-meta">${item.label}</p>
    <h3>${item.title}</h3>
    <p>${item.context}</p>
    <p><a href="${item.link}" data-advisory-reader="work-${item.id}">Read case study<span class="hub-visually-hidden"> · ${item.title}</span></a></p>
    <dialog class="hub-reader advisory-reader" id="work-${item.id}" aria-labelledby="work-${item.id}-title">
      <form method="dialog"><button type="submit">Close</button></form>
      <h3 id="work-${item.id}-title">${item.title}</h3>
      <dl>${[['Context', item.context], ['Methodology', item.methodology], ['Key Output', item.output], ['Impact', item.impact]]
        .map(([heading, copy]) => '<dt>' + heading + '</dt><dd>' + copy + '</dd>').join('')}</dl>
      <p><a href="${item.link}">${item.linkLabel}</a></p>
    </dialog>
  </article>`).join('');
  return `<section id="selected-work" class="wrap section advisory-addon" aria-labelledby="selected-work-title">
    <h2 id="selected-work-title">Selected Work</h2>
    <div class="advisory-grid advisory-work-grid">${cards}</div>
  </section>`;
}

export function advisoryServices(email) {
  const cards = services.map(([id, title, copy]) => `<article class="card advisory-service-card" data-service="${id}">
      <h3>${encode(title)}</h3>
      <p>${encode(copy)}</p>
      <a href="#advisory-booking" data-advisory-scope="${id}">Discuss this service<span class="visually-hidden">: ${encode(title)}</span> <span aria-hidden="true">↗</span></a>
    </article>`).join('');
  const topics = services.map(([id, title]) => `<option value="${id}">${encode(title)}</option>`).join('');
  return `<div class="advisory-page-layout">
    <section id="services" class="advisory-addon" aria-labelledby="services-title">
      <h2 id="services-title">Services</h2>
      <div class="advisory-grid advisory-work-grid">${cards}</div>
    </section>
    <section id="advisory-booking" class="card advisory-booking" aria-labelledby="advisory-booking-title">
      <h2 id="advisory-booking-title">15-minute discovery call</h2>
      <p>Tell me what you’re working on and when you’re available. The request opens in your email app.</p>
      <div class="advisory-request-fields" hidden>
        <label>Project scope
          <select id="advisory-project-scope"><option value="">Choose a topic</option>${topics}<option value="career">Career Opportunity</option></select>
        </label>
        <label>Project context <span>(optional)</span>
          <textarea id="advisory-context" rows="3" maxlength="1200"></textarea>
        </label>
        <label>Preferred times and time zone <span>(optional)</span>
          <input id="advisory-availability" type="text" maxlength="160">
        </label>
      </div>
      <a id="advisory-book-link" class="button primary" href="mailto:${encode(email)}?subject=15-minute%20discovery%20call">Open email draft</a>
    </section>
  </div>`;
}

export const advisorySignup = `<section id="macro-brief-signup" class="wrap section advisory-addon" aria-labelledby="advisory-brief-title">
  <form id="advisory-newsletter" action="api/subscribe" method="post"><input type="text" name="website" tabindex="-1" autocomplete="off" hidden>
    <div class="advisory-form-line advisory-newsletter-row">
      <h2 id="advisory-brief-title">Weekly Macro Brief</h2>
      <label for="advisory-email" class="hub-visually-hidden">Email address</label>
      <input id="advisory-email" name="email" type="email" placeholder="Email address" autocomplete="email" required maxlength="254">
      <button type="submit" class="primary">Subscribe</button>
    </div>
    <p class="advisory-newsletter-status" role="status"></p>
  </form>
</section>`;
