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
  ['Financial Modeling & Valuation', 'DCF, comparable-company analysis, and sensitivities with clear assumptions and an auditable model.', 'Valuation'],
  ['Fractional CFO Advisory', 'Project-based support for cash-flow forecasts, budgets, KPI reporting, and management decision materials.', 'Advisory'],
  ['Cross-Border India–Nepal Analysis', 'Compare pricing, FX exposure, trade costs, and market conditions for a defined business question.', 'Research'],
  ['Custom Macro Briefings', 'Focused notes on policy, market developments, and the indicators that matter to your decision.', 'Research'],
];
const experience = [
  ['Apr–Jun 2026', 'Bottlers Nepal Limited', 'Strategic finance internship. Presented the relocation business case and DCF, and evaluated sites and leases.'],
  ['2026', 'Grant Thornton Bharat', 'Lean Six Sigma Green Belt certification.'],
  ['2025', 'Bloomberg for Education', 'Bloomberg Market Concepts and Bloomberg Finance Fundamentals certifications.'],
  ['Sep–Dec 2024', 'Himalayan Social Journey Trekking', 'Client operations internship. Supported itinerary design, service coordination, and client enquiries.'],
  ['Jun–Aug 2024', 'Nepal Stock Exchange', 'Capital markets internship. Analysed listed-company metrics and gained exposure to securities listing and market surveillance.'],
  ['2024', 'Kathmandu University', 'BBA in Finance. Recognised as seventh-semester batch topper.'],
];

const encode = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

export function executiveNavigation(header, isHub) {
  const hub = isHub ? '' : 'finance-hub.html';
  const home = isHub ? 'index.html' : '';
  const label = (key, copy) => '<span data-hub-text="' + key + '">' + copy + '</span>';
  const switcher = `<div class="exec-switcher" data-mode="${isHub ? 'finance' : 'about'}" role="group" aria-label="Switch site section">
    <a data-mode-link href="${home}#about"${isHub ? '' : ' aria-current="page"'}>${label('about', 'About')}</a>
    <a data-mode-link href="${hub}#dashboard"${isHub ? ' aria-current="page"' : ''}>${label('finance', 'Finance Hub')}</a>
  </div>`;
  const contact = '<a class="exec-contact" href="' + home + '#contact">' + label('contact', 'Contact') + '</a>';
  const booking = `<div class="exec-booking">
    <a class="exec-book" href="${home}#advisory-booking">Book a Call <span aria-hidden="true">↗</span></a>
    <small>Portfolio &amp; Advisory Consultation</small>
  </div>`;
  const row = (href, title, key, description = '') =>
    '<li><a href="' + href + '">' + (key ? label(key, title) : title) +
    (description ? '<small>' + description + '</small>' : '') + '</a></li>';

  return header.replace(/(<nav id="site-links"[^>]*>)[\s\S]*?(<\/nav>)/, (_, open, close) => open +
    `<div class="exec-desktop">
      <div class="exec-desktop-modes">${switcher}
        <details class="hub-nav exec-explore">
          <summary>Explore</summary>
          <div class="hub-nav-links">${[
            ['dashboard', 'Dashboard', 'dashboard'], ['global-markets', 'Global Markets', 'global-markets'],
            ['central-banks', 'Central Banks', 'central-banks'], ['economic-indicators', 'Economic Indicators', 'economic-indicators'],
            ['market-news', 'Market News', 'market-news'], ['financial-tools', 'Financial Tools', 'financial-tools'],
            ['research', 'Research', 'research'],
          ].map(([id, title, key]) => '<a href="' + hub + '#' + id + '">' + label(key, title) + '</a>').join('')}</div>
        </details>
      </div>
      <div class="exec-desktop-utilities">${contact}${booking}</div>
    </div>
    <div class="advisory-drawer">
      ${switcher}
      <div class="exec-drawer-scroll">
        <div role="group" aria-labelledby="exec-profile-title">
          <p class="exec-group-label" id="exec-profile-title">Profile</p>
          <ul>${row(home + '#home', 'Home')}${row(home + '#about', 'About', 'about', 'Personal &amp; Background')}</ul>
        </div>
        <div role="group" aria-labelledby="exec-finance-title">
          <p class="exec-group-label" id="exec-finance-title">${label('finance', 'Finance Hub')}</p>
          <ul>${row(hub + '#dashboard', 'Finance Hub', 'finance', 'Overview')}
            ${row(hub + '#global-markets', 'Market', 'jump-global-markets')}
            ${row(hub + '#financial-tools', 'Tools', 'jump-financial-tools')}
            ${row(hub + '#research', 'Guides')}</ul>
        </div>
      </div>
      <div class="exec-drawer-bottom">${contact}${booking}</div>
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
    <h2 id="selected-work-title">Selected Work &amp; Financial Models</h2>
    <div class="advisory-grid advisory-work-grid">${cards}</div>
    <div class="advisory-downloads">
      <h3>Models &amp; Templates</h3><p>Download published research and methodology examples.</p>
      <ul>${cases.filter(item => item.link.endsWith('.pdf')).map(item =>
        '<li><a href="' + item.link + '" download>' + item.title + ' (PDF)</a></li>').join('')}</ul>
    </div>
  </section>`;
}

export function advisoryServices(email) {
  const cards = services.map(([title, copy, scope]) => `<article class="card"><h3>${encode(title)}</h3>
    <p>${copy}</p><p><a href="#advisory-booking" data-advisory-scope="${scope}">Discuss this scope</a></p></article>`).join('');
  return `<section id="services" class="wrap section advisory-addon" aria-labelledby="services-title">
    <h2 id="services-title">Advisory &amp; Services</h2>
    <div class="advisory-grid advisory-work-grid">${cards}</div>
    <div id="advisory-booking" class="card advisory-booking">
      <h3>Discovery call</h3>
      <p>Choose a project scope and send a 15-minute call request by email.</p>
      <div class="advisory-form-line">
        <label for="advisory-project-scope">Project scope
          <select id="advisory-project-scope"><option>Valuation</option><option>Advisory</option><option>Research</option><option>Career Opportunity</option></select>
        </label>
        <a id="advisory-book-link" class="button primary" href="mailto:${encode(email)}?subject=15-minute%20discovery%20call%20%7C%20Valuation">Book a 15-Min Discovery Call</a>
      </div>
    </div>
  </section>`;
}

export const advisoryCredentials = `<section id="credentials-endorsements" class="wrap section advisory-addon" aria-labelledby="advisory-credentials-title">
  <h2 id="advisory-credentials-title">Credentials &amp; Endorsements</h2>
  <p><a class="button primary" href="${downloads}diwas-khanal-executive-cv.pdf" download>Download Executive CV</a></p>
  <h3>Experience &amp; Credentials</h3>
  <ol class="advisory-timeline">${experience.map(([date, name, copy]) =>
    '<li><span class="advisory-meta">' + date + '</span><div><strong>' + name + '</strong><p>' + copy + '</p></div></li>').join('')}</ol>
  <h3>Documented Recognition</h3>
  <div class="advisory-grid advisory-recognition">
    <article class="card"><h4>Management approval</h4><p>The headquarters relocation business case received formal approval during the 2026 internship.</p>
      <p><a href="case-study.html">Relocation case study</a></p></article>
    <article class="card"><h4>Batch topper</h4><p>Recognised for seventh-semester academic performance in the BBA Finance programme.</p>
      <p><a href="${downloads}diwas-khanal-executive-cv.pdf">Executive CV (PDF)</a></p></article>
    <article class="card"><h4>Lean Six Sigma Green Belt</h4><p>Professional certification from Grant Thornton Bharat, 2026.</p>
      <p><a href="assets/img/credentials/lean-six-sigma-green-belt.webp">View certificate</a></p></article>
  </div>
</section>`;

export const advisorySignup = `<section id="macro-brief-signup" class="wrap section advisory-addon" aria-labelledby="advisory-brief-title">
  <form id="advisory-newsletter" action="api/subscribe" method="post">
    <div class="advisory-form-line advisory-newsletter-row">
      <h2 id="advisory-brief-title">Weekly Macro Brief</h2>
      <label for="advisory-email" class="hub-visually-hidden">Email address</label>
      <input id="advisory-email" name="email" type="email" placeholder="Email address" autocomplete="email" required maxlength="254">
      <button type="submit" class="primary">Subscribe</button>
    </div>
    <p class="advisory-newsletter-status" role="status"></p>
  </form>
</section>`;
