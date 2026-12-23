const dictionary = {
  finance: ['वित्त केन्द्र', 'वित्त केंद्र'], dashboard: ['ड्यासबोर्ड', 'डैशबोर्ड'],
  'global-markets': ['विश्व बजार', 'वैश्विक बाज़ार'], 'central-banks': ['केन्द्रीय बैंकहरू', 'केंद्रीय बैंक'],
  'economic-indicators': ['आर्थिक सूचकहरू', 'आर्थिक संकेतक'], 'market-news': ['बजार समाचार', 'बाज़ार समाचार'],
  'financial-tools': ['वित्तीय उपकरणहरू', 'वित्तीय उपकरण'], research: ['अनुसन्धान', 'शोध'],
  about: ['परिचय', 'परिचय'], contact: ['सम्पर्क', 'संपर्क'],
  intro: ['भारत, नेपाल र संयुक्त राज्य अमेरिकाका बजार, मौद्रिक नीति र आर्थिक सूचकहरू।', 'भारत, नेपाल और संयुक्त राज्य अमेरिका के बाज़ार, मौद्रिक नीति और आर्थिक संकेतक।'],
  'jump-global-markets': ['बजार', 'बाज़ार'], 'jump-central-banks': ['केन्द्रीय बैंक', 'केंद्रीय बैंक'],
  'jump-economic-indicators': ['अर्थतन्त्र', 'अर्थव्यवस्था'], 'jump-market-news': ['समाचार', 'समाचार'],
  'jump-financial-tools': ['उपकरणहरू', 'उपकरण'], 'jump-research': ['अनुसन्धान', 'शोध'],
  'region-All': ['सबै', 'सभी'], 'region-IN': ['भारत', 'भारत'], 'region-NP': ['नेपाल', 'नेपाल'],
  'region-US': ['अमेरिका', 'अमेरिका'], all: ['सबै', 'सभी'],
  'policy-rates': ['नीतिगत दरहरू', 'नीतिगत दरें'], 'last-change': ['पछिल्लो परिवर्तन', 'पिछला परिवर्तन'],
  stance: ['नीतिको रुख', 'नीति का रुख'], 'decision-date': ['निर्णय मिति', 'निर्णय की तारीख'],
  observation: ['अवलोकन', 'अवलोकन'], updated: ['पछिल्लो अद्यावधिक', 'पिछला अपडेट'],
  'source-dates': ['स्रोतको मिति हेर्नुहोस्', 'स्रोत की तारीख देखें'], saved: ['सुरक्षित तथ्याङ्क', 'सहेजा गया आँकड़ा'],
  stale: ['पुरानो तथ्याङ्क', 'पुराना आँकड़ा'],
  'market-refresh-failed': ['बजारको अद्यावधिक उपलब्ध छैन।', 'बाज़ार का अपडेट उपलब्ध नहीं है।'],
  awaiting: ['स्रोतको प्रतीक्षामा', 'स्रोत की प्रतीक्षा'], 'no-history': ['ऐतिहासिक तथ्याङ्क उपलब्ध छैन', 'ऐतिहासिक आँकड़े उपलब्ध नहीं'],
  'no-meeting': ['अर्को मिति घोषणा भएको छैन', 'अगली तारीख घोषित नहीं'], calendar: ['नीति पात्रो', 'नीति कैलेंडर'],
  upcoming: ['आगामी', 'आगामी'], completed: ['सम्पन्न', 'संपन्न'],
  'no-events': ['तोकिएका वा अभिलेखित कार्यक्रम छैनन्।', 'कोई निर्धारित या दर्ज कार्यक्रम नहीं।'],
  'show-more': ['थप हेर्नुहोस्', 'और देखें'], 'show-less': ['कम हेर्नुहोस्', 'कम देखें'], top: ['माथि', 'ऊपर'],
  pulse: ['सेयर र वस्तु बजार', 'शेयर और कमोडिटी बाज़ार'], fx: ['विदेशी मुद्रा र सरकारी प्रतिफल', 'विदेशी मुद्रा और सरकारी प्रतिफल'],
  macro: ['समष्टिगत अर्थतन्त्रको तुलना', 'समष्टि अर्थव्यवस्था की तुलना'],
  cadence: ['अवलोकन मिति र अवधि तुलना गर्नुहोस्। विश्व बैंकका भारत र नेपालका तथ्याङ्क वार्षिक हुन्।', 'अवलोकन की तारीख और अवधि देखें। भारत और नेपाल की विश्व बैंक शृंखलाएँ वार्षिक हैं।'],
  'top-stories': ['मुख्य समाचार', 'प्रमुख समाचार'], compound: ['चक्रवृद्धि गणक', 'चक्रवृद्धि कैलकुलेटर'],
  illustrative: ['उदाहरणका लागि मात्र। रकममा कर र शुल्क समावेश छैन।', 'केवल उदाहरण के लिए। रकम में कर और शुल्क शामिल नहीं हैं।'],
  initial: ['सुरुको रकम', 'शुरुआती राशि'], monthly: ['मासिक थप रकम', 'मासिक जमा'], annual: ['वार्षिक प्रतिफल (%)', 'वार्षिक प्रतिफल (%)'],
  years: ['वर्ष', 'वर्ष'], calculate: ['गणना गर्नुहोस्', 'गणना करें'], 'copy-summary': ['सारांश प्रतिलिपि', 'सारांश कॉपी करें'],
  'read-summary': ['सारांश पढ्नुहोस्', 'सारांश पढ़ें'], close: ['बन्द गर्नुहोस्', 'बंद करें'], takeaways: ['मुख्य बुँदाहरू', 'मुख्य बिंदु'],
  published: ['पोर्टफोलियोमा प्रकाशित', 'पोर्टफोलियो पर प्रकाशित'], 'reading-time': ['मिनेटको पढाइ', 'मिनट का पठन'],
  'open-paper': ['पूरा शोधपत्र खोल्नुहोस् (PDF)', 'पूरा शोधपत्र खोलें (PDF)'], 'copy-link': ['लिङ्क प्रतिलिपि', 'लिंक कॉपी करें'],
  'weekly-brief': ['साप्ताहिक आर्थिक सारांश प्राप्त गर्नुहोस्', 'साप्ताहिक आर्थिक सारांश पाएँ'],
  'email-address': ['इमेल ठेगाना', 'ईमेल पता'], subscribe: ['सदस्यता लिनुहोस्', 'सदस्यता लें'],
  resume: ['जीवनी डाउनलोड गर्नुहोस्', 'रिज़्यूमे डाउनलोड करें'], 'get-in-touch': ['सम्पर्क गर्नुहोस्', 'संपर्क करें'],
  disclaimer: ['जानकारीका लागि मात्र। लगानी, कर वा कानुनी सल्लाह होइन।', 'केवल जानकारी के लिए। यह निवेश, कर या कानूनी सलाह नहीं है।'],
};
const original = new WeakMap();
const select = document.querySelector('#hub-language');
const locales = { en: 'en-IN', ne: 'ne-NP', hi: 'hi-IN' };
let language = 'en';

function applyLanguage() {
  document.querySelectorAll('[data-hub-text]').forEach(element => {
    if (!original.has(element)) original.set(element, element.textContent);
    element.textContent = dictionary[element.dataset.hubText]?.[{ ne: 0, hi: 1 }[language]] ?? original.get(element);
    element.lang = language;
  });
  for (const label of document.querySelectorAll('[data-local-sync]')) {
    label.textContent = new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' })
      .format(new Date(label.dateTime)) + ' IST';
  }
}
if (select) {
  try {
    const saved = localStorage.getItem('diwas-hub-language');
    if (Object.hasOwn(locales, saved)) language = saved;
  } catch {}
  select.value = language;
  select.addEventListener('change', () => {
    language = select.value;
    try { localStorage.setItem('diwas-hub-language', language); } catch {}
    applyLanguage();
  });
  applyLanguage();
}

const main = document.querySelector('.hub-main');
if (main) {
  const news = main.querySelector('[data-hub-news-version]');
  if (news) {
    const interval = 5 * 60_000;
    const lists = [...news.querySelectorAll('.hub-news-list')];
    const stamp = news.querySelector('time[data-local-sync]');
    const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });
    let checked = 0;
    async function refreshNews() {
      if (document.hidden || Date.now() - checked < interval) return;
      checked = Date.now();
      try {
        const response = await fetch(new URL('data/news.json', location.href), {
          cache: 'no-cache', signal: AbortSignal.timeout(8000),
        });
        if (!response.ok) return;
        const { updatedAt, stories, centralBanks } = await response.json();
        if (!(Date.parse(updatedAt) > (Date.parse(news.dataset.hubNewsVersion) || 0))) return;
        const nextLists = [stories.slice(0, 5), centralBanks.slice(0, 3)].map(items => items.map(item => {
          const url = new URL(item.link);
          if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Invalid news link');
          const entry = document.createElement('li');
          const link = document.createElement('a');
          link.href = url.href;
          link.textContent = item.title;
          const source = document.createElement('p');
          const published = document.createElement('time');
          published.dateTime = item.publishedAt;
          published.textContent = date.format(new Date(item.publishedAt.slice(0, 10)));
          source.append(item.source, ' · ', published);
          entry.append(link, source);
          return entry;
        }));
        lists.forEach((list, index) => list.replaceChildren(...nextLists[index]));
        if (stamp) {
          stamp.dateTime = updatedAt;
          stamp.textContent = updatedAt.replace('T', ' ').slice(0, 16) + ' UTC';
        }
        news.dataset.hubNewsVersion = updatedAt;
        applyLanguage();
      } catch {
        // Keep the last published headlines when the next snapshot is unavailable.
      }
    }
    refreshNews();
    setInterval(refreshNews, interval);
    document.addEventListener('visibilitychange', refreshNews);
  }
  const regionControls = [...main.querySelectorAll('[data-region]')];
  function filterRegion() {
    const selected = main.dataset.selectedRegion ?? 'All';
    main.querySelectorAll('[data-hub-country]').forEach(row => {
      row.hidden = selected !== 'All' && !row.dataset.hubCountry.split(' ').includes(selected);
    });
  }
  for (const button of regionControls) {
    button.addEventListener('click', () => {
      const selected = button.dataset.region;
      main.dataset.selectedRegion = selected;
      regionControls.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      filterRegion();
    });
  }

  // GitHub Pages serves the staged snapshot. Vercel can fetch fresh snapshots without a redeploy.
  if (document.documentElement.hasAttribute('data-live-markets') || location.hostname === 'diwas-khanal.com.np') {
    let cards = main.querySelector('[data-hub-market-cards]');
    const interval = 5 * 60_000;
    let checked = 0;
    let displayedRevision;
    async function refreshMarkets() {
      if (!cards || document.hidden || Date.now() - checked < interval) return;
      checked = Date.now();
      try {
        const response = await fetch('/api/markets', { signal: AbortSignal.timeout(47000) });
        if (!response.ok) throw new Error('Snapshot unavailable');
        const { updatedAt, html, revision } = await response.json();
        if (!(Date.parse(updatedAt) >= Date.parse(cards.dataset.hubMarketCards)) || typeof html !== 'string') {
          throw new Error('Invalid market snapshot');
        }
        if (revision !== displayedRevision || cards.querySelector('[data-market-refresh-failed]')) {
          const template = document.createElement('template');
          template.innerHTML = html;
          const updated = template.content.firstElementChild;
          if (updated?.dataset.hubMarketCards !== updatedAt) throw new Error('Invalid market cards');
          cards.replaceWith(updated);
          cards = updated;
          displayedRevision = revision;
          filterRegion();
          applyLanguage();
        }
      } catch {
        if (cards.querySelector('[data-market-refresh-failed]')) return;
        const status = document.createElement('p');
        status.className = 'hub-stamp';
        status.dataset.marketRefreshFailed = '';
        status.dataset.hubText = 'market-refresh-failed';
        status.textContent = 'Market refresh unavailable. Showing the last saved values.';
        cards.prepend(status);
        applyLanguage();
      }
    }
    refreshMarkets();
    setInterval(refreshMarkets, interval);
    document.addEventListener('visibilitychange', refreshMarkets);
  }

  for (const badge of main.querySelectorAll('[data-meeting]')) {
    const today = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: badge.dataset.zone })
      .format(new Date());
    const days = Math.round((Date.parse(badge.dataset.meeting) - Date.parse(today)) / 86400000);
    if (days > 0) badge.textContent = 'Next meeting in ' + days + (days === 1 ? ' day' : ' days') + ' · ' + badge.textContent.split(' · ')[1];
    else if (today <= badge.dataset.meetingEnd) badge.textContent = 'Meeting today · ' + badge.textContent.split(' · ')[1];
  }

  const bankControls = [...main.querySelectorAll('[data-bank-filter]')];
  const events = [...main.querySelectorAll('#hub-events [data-bank]')];
  const more = document.querySelector('#hub-events-more');
  let bank = 'All';
  let expanded = false;
  const moreText = more.querySelector('span');

  function updateCalendar() {
    let matches = 0;
    let visible = 0;
    for (const event of events) {
      const relevant = bank === 'All' || bank === event.dataset.bank;
      if (relevant) matches++;
      event.hidden = !(relevant && (expanded || event.dataset.default.split(' ').includes(bank)));
      if (!event.hidden) visible++;
    }
    document.querySelector('#hub-calendar-empty').hidden = visible > 0;
    more.hidden = matches <= 4;
    more.setAttribute('aria-expanded', String(expanded));
    original.set(moreText, expanded ? 'Show less' : 'Show more');
    moreText.dataset.hubText = expanded ? 'show-less' : 'show-more';
    applyLanguage();
  }
  for (const button of bankControls) {
    button.addEventListener('click', () => {
      bank = button.dataset.bankFilter;
      expanded = false;
      bankControls.forEach(control => control.setAttribute('aria-pressed', String(control === button)));
      updateCalendar();
    });
  }
  more.addEventListener('click', () => {
    expanded = !expanded;
    updateCalendar();
  });
  updateCalendar();

  async function copyText(value, status) {
    try {
      await navigator.clipboard.writeText(value);
      status.textContent = 'Copied.';
    } catch {
      window.prompt('Copy the text below', value);
    }
  }

  function openReader() {
    const dialog = document.getElementById(location.hash.slice(1));
    if (dialog?.matches('.hub-reader') && !dialog.open) dialog.showModal();
  }
  for (const link of main.querySelectorAll('[data-reader]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState(null, '', link.hash);
      openReader();
    });
  }
  for (const dialog of main.querySelectorAll('.hub-reader')) {
    dialog.addEventListener('close', () => {
      if (location.hash === '#' + dialog.id) history.replaceState(null, '', '#research');
      main.querySelector('[data-reader="' + dialog.id + '"]')?.focus({ preventScroll: true });
    });
    dialog.querySelector('[data-copy-link]').addEventListener('click', () => {
      const url = new URL(location.href);
      url.hash = dialog.id;
      copyText(url.href, dialog.querySelector('.hub-feedback'));
    });
  }
  window.addEventListener('hashchange', () => {
    const current = main.querySelector('.hub-reader[open]');
    if (current && location.hash !== '#' + current.id) current.close();
    openReader();
  });
  openReader();

  const calculator = document.querySelector('#hub-calculator');
  const output = document.querySelector('#hub-calculation');
  function calculate() {
    if (!calculator.reportValidity()) return '';
    const [initial, monthly, annual, years] = ['initial', 'monthly', 'annual', 'years']
      .map(key => calculator.elements.namedItem(key).valueAsNumber);
    const periods = years * 12;
    const rate = Math.expm1(Math.log1p(annual / 100) / 12);
    const growth = Math.expm1(Math.log1p(rate) * periods);
    const total = initial * (1 + growth) + (rate === 0 ? monthly * periods : monthly * growth / rate);
    const format = new Intl.NumberFormat(locales[language], { maximumFractionDigits: 2 });
    const result = 'Estimated balance ' + format.format(total) + ' · Total contributions ' +
      format.format(initial + monthly * periods) + ' · ' + years + ' years';
    output.textContent = result;
    return result;
  }
  calculator.addEventListener('submit', event => { event.preventDefault(); calculate(); });
  document.querySelector('#hub-copy-summary').addEventListener('click', () => {
    const result = calculate();
    if (result) copyText(result + '. Illustrative purposes only.', document.querySelector('#hub-copy-status'));
  });
  calculate();

  const subscription = document.querySelector('#hub-subscribe');
  subscription.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = subscription.querySelector('button');
    const status = document.querySelector('#hub-subscription-status');
    submit.disabled = true;
    status.textContent = 'Submitting…';
    try {
      const response = await fetch(subscription.action, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: subscription.elements.email.value.trim(), website: subscription.elements.website.value }),
        signal: AbortSignal.timeout(10000),
      });
      if (!response.ok) throw new Error();
      status.textContent = 'Check your email for a confirmation link.';
      subscription.reset();
    } catch {
      status.textContent = 'Signup is currently unavailable. Please try again later.';
    } finally {
      submit.disabled = false;
    }
  });
}
