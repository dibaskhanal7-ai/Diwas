import { readFile, rename, writeFile } from "node:fs/promises";

const sources = [
  {
    name: "Capital Data Wire", host: "capitaldatawire.com", region: "World markets",
    urls: ["https://capitaldatawire.com/feeds/main.rss"],
    // https://capitaldatawire.com/for-publishers permits attributed excerpts.
  },
  {
    name: "Global Voices", host: "globalvoices.org", region: "Nepal",
    urls: ["https://globalvoices.org/-/world/south-asia/nepal/feed/"],
    license: "https://creativecommons.org/licenses/by/3.0/",
  },
  {
    name: "WeNepal", host: "wenepal.com", region: "Nepal",
    urls: ["https://wenepal.com/feeds/economy.xml", "https://wenepal.com/feeds/nepse.xml"],
    // https://wenepal.com/acceptable-use permits attributed short extracts and feed headlines.
  },
];

const hour = 3600000;
const userAgent = "DiwasKhanalPortfolio/1.0 (+https://diwas-khanal.com.np/)";
const fed = {
  name: "Federal Reserve", host: "federalreserve.gov", region: "United States", headlineOnly: true,
  urls: ["press_all", "press_monetary", "speeches_and_testimony"].map(feed =>
    "https://www.federalreserve.gov/feeds/" + feed + ".xml"),
};
const centralSources = [
  {
    name: "Reserve Bank of India", host: "rbi.org.in", region: "India", headlineOnly: true,
    urls: ["https://www.rbi.org.in/pressreleases_rss.xml", "https://rbi.org.in/notifications_rss.xml"],
    defaultOffset: " +0530",
  },
  {
    name: "Nepal Rastra Bank", host: "nrb.org.np", region: "Nepal", headlineOnly: true,
    urls: ["notices", "monetary-policy", "reports"].map(category =>
      "https://www.nrb.org.np/category/" + category + "/feed/"),
  },
  fed,
];
const yahoo = {
  name: "Yahoo Finance", host: "finance.yahoo.com", region: "World markets", headlineOnly: true,
  urls: ["^GSPC", "^DJI", "^IXIC"].map(symbol =>
    "https://feeds.finance.yahoo.com/rss/2.0/headline?s=" + encodeURIComponent(symbol) + "&region=US&lang=en-US"),
};
const isYahoo = story => story.source === yahoo.name;
const isCentral = story => centralSources.some(source => source.name === story.source || articleUrl(story.link, source.host));
const recent = (story, now) => {
  const age = now - Date.parse(story.publishedAt);
  return age >= 0 && age <= 48 * hour;
};

const keywords = [
  /\b(?:NEPSE|SEBON|RBI|Sensex|Nifty|IPO|SEBI)\b/i,
  /\b(?:Nepal Rastra Bank|Reserve Bank of India|equity research|corporate finance)\b/i,
  /\b(?:M&A|mergers?|acquisitions?|valuation|bank(?:s|ing)?|interest rates?|monetary policy)\b/i,
  /\b(?:stock market|equities|shares|securities|bonds?|earnings|market capitalisation|dividends?)\b/i,
  /\b(?:treasur(?:y|ies)|inflation|unemployment rate|stock|dividends?|institutional stake|yields?|markets?)\b/i,
  /नेप्से|सेबोन|राष्ट्र बैंक|शेयर बजार|मौद्रिक नीति/u,
];
const entities = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ",
  rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…",
};
function decode(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (original, entity) => {
    if (entity[0] !== "#") return entities[entity.toLowerCase()] ?? original;
    const hex = entity[1].toLowerCase() === "x";
    const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : original;
  });
}
function field(item, name) {
  const expression = new RegExp("<" + name + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + name + ">", "i");
  const value = item.match(expression)?.[1]?.trim() ?? "";
  return value.startsWith("<![CDATA[") && value.endsWith("]]>") ? value.slice(9, -3) : decode(value);
}
function plain(value) {
  return decode(value.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->|<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}
function excerpt(value) {
  const text = Array.from(plain(value));
  if (text.length <= 140) return text.join("");
  return text.slice(0, 139).join("").replace(/\s+\S*$/, "").trimEnd() + "…";
}
function articleUrl(value, host) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password ||
        (url.hostname !== host && url.hostname !== "www." + host)) return;
    url.hash = "";
    for (const key of [...url.searchParams.keys()]) {
      if (/^(?:utm_|fbclid$|gclid$|\.tsrc$)/i.test(key)) url.searchParams.delete(key);
    }
    url.searchParams.sort();
    return url.href;
  } catch {
    return;
  }
}
export function parseFeed(xml, source) {
  if (!/<rss\b/i.test(xml) || !/<channel\b/i.test(xml) || !/<\/rss>\s*$/i.test(xml) || /<!DOCTYPE/i.test(xml)) {
    throw new Error("Invalid RSS document");
  }
  // Mask CDATA while finding item boundaries, then read fields from the original XML.
  const structuralXml = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, match => " ".repeat(match.length));
  const entries = [...structuralXml.matchAll(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi)];
  if (!entries.length) throw new Error("RSS feed has no item records");
  return entries.flatMap(entry => {
    const item = xml.slice(entry.index, entry.index + entry[0].length);
    const title = plain(field(item, "title"));
    const link = articleUrl(field(item, "link"), source.host);
    const date = field(item, "pubDate");
    const hasZone = /(?:Z|GMT|UTC|[+-]\d{4}|[+-]\d{2}:\d{2})$/i.test(date);
    const published = date && (hasZone || source.defaultOffset)
      ? Date.parse(date + (hasZone ? "" : source.defaultOffset)) : NaN;
    const snippet = source.headlineOnly ? "" : excerpt(field(item, "description"));
    const author = source.headlineOnly ? "" : plain(field(item, "dc:creator"));
    if (source.license && !author) return [];
    if (!title || !link || (!source.headlineOnly && !snippet) || !Number.isFinite(published)) return [];
    return [{ title, link, source: source.name, region: source.region, publishedAt: new Date(published).toISOString(),
      ...(snippet && { snippet }),
      ...(author && { author }), ...(source.license && { license: source.license }),
    }];
  });
}

function titleKey(title) {
  return title.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();
}
function linkKey(link) {
  return link.replace(/^https:\/\/www\./i, "https://").replace(/\/(?=\?|$)/, "");
}

export function rankStories(stories, now, limit = 5) {
  const score = ({ title, snippet = "", publishedAt }) => {
    const relevance = keywords.reduce((total, pattern) => total + (pattern.test(title) ? 3 : pattern.test(snippet) ? 1 : 0), 0);
    const age = (now - Date.parse(publishedAt)) / hour;
    return relevance && age >= 0 && age <= 48 ? relevance + (48 - age) / 12 : 0;
  };
  const ranked = stories.map(story => ({ story, score: score(story) })).filter(item => item.score)
    .sort((a, b) => b.score - a.score || b.story.publishedAt.localeCompare(a.story.publishedAt));
  const links = new Set();
  const titles = new Set();
  const counts = new Map();
  const result = [];
  for (const { story } of ranked) {
    const title = titleKey(story.title);
    const link = linkKey(story.link);
    const count = counts.get(story.source) ?? 0;
    if (links.has(link) || titles.has(title) || count >= 2) continue;
    links.add(link);
    titles.add(title);
    counts.set(story.source, count + 1);
    result.push(story);
    if (result.length === limit) break;
  }
  return result;
}

async function fetchFeed(url, source, request) {
  const response = await request(url, {
    headers: { Accept: "application/rss+xml, text/xml;q=0.9, application/xml;q=0.8", "User-Agent": userAgent },
    signal: AbortSignal.timeout(18000),
  });
  if (!response.ok) throw new Error(source.name + " returned HTTP " + response.status);
  const stories = parseFeed(await response.text(), source);
  if (!stories.length) throw new Error(source.name + " has no usable RSS entries");
  console.log(source.name + ": " + stories.length + " usable entries from " + url);
  return stories;
}

export function parseNewsData(payload, key) {
  if (payload?.status !== "success" || !Array.isArray(payload.results)) {
    throw new Error("NewsData.io did not return a successful result");
  }
  return payload.results.flatMap(item => {
    if (typeof item?.url !== "string") return [];
    const source = sources.find(candidate => articleUrl(item.url, candidate.host));
    if (!source || typeof item.title !== "string" || typeof item.meta_description !== "string") return [];
    const link = articleUrl(item.url, source.host);
    const title = plain(item.title);
    const snippet = excerpt(item.meta_description);
    const published = Date.parse(item.published_at);
    const author = Array.isArray(item.creator)
      ? item.creator.filter(name => typeof name === "string").map(plain).filter(Boolean).join(", ")
      : "";
    if (!title || !snippet || !Number.isFinite(published) || (source.license && !author) ||
        (key && [item.url, item.title, item.meta_description, author].some(value => value.includes(key)))) return [];
    return [{ title, link, source: source.name, region: source.region, publishedAt: new Date(published).toISOString(), snippet,
      ...(author && { author }), ...(source.license && { license: source.license }),
    }];
  });
}

async function fetchNewsData(key, request) {
  const url = new URL("https://newsdata.io/api/2/news");
  url.search = new URLSearchParams({
    source_url: sources.map(source => source.host).join(","),
    timeframe: "48", size: "10", content: "0", remove_duplicate: "1",
  });
  try {
    const response = await request(url, {
      headers: { Accept: "application/json", "X-ACCESS-KEY": key },
      signal: AbortSignal.timeout(12000),
      redirect: "error",
    });
    if (!response.ok) {
      console.warn("NewsData.io skipped (HTTP " + response.status + ")");
      return null;
    }
    const stories = parseNewsData(await response.json(), key);
    console.log("NewsData.io: " + stories.length + " reusable entries");
    return stories;
  } catch {
    // Do not log exceptions, headers, or response bodies from authenticated requests.
    console.warn("NewsData.io skipped (request or response failed)");
    return null;
  }
}

const regionSlots = [["Nepal", 2], ["India", 1], ["World markets", 2]];
const nepaliFinance = /\b(?:NEPSE|SEBON|NRB|Nepal(?:i)?|Kathmandu|Biratnagar|Rastra Bank|per tola)\b|नेपाल|नेप्से|सेबोन|राष्ट्र बैंक/iu;
const fedPolicy = /\b(?:FOMC|Federal Open Market Committee|federal funds|monetary policy|discount rate|economic projections|Beige Book|financial stability)\b/i;

export function centralBankTopic(story) {
  const title = story.title.replace(/[‐‑–—]/g, "-");
  if (story.source === fed.name) {
    if (/\/(?:orders|enforcement)\d/i.test(story.link) ||
        /\b(?:enforcement actions?|(?:tentative )?schedule of|opening remarks|college fed challenge|approval of (?:an? )?applications?)\b/i.test(title)) return false;
    return fedPolicy.test(title) ||
      /\b(?:U\.?S\.? economy|economic outlook|inflation|labor market|employment|interest rates?|liquidity|repo|reserve balances|balance sheet|capital requirements|stress tests?|financial institutions rating system|FedNow|banking supervision|supervision and regulation|banking regulations?|lending standards|payment systems?|holding company capital)\b/i.test(title);
  }
  const repo = /\b(?:repo|vrr|vrrr|reverse repo)\b/i;
  if (story.source === "Reserve Bank of India") {
    if (/\b(?:treasury[ -]bills?|t[ -]bills?)\b/i.test(title) ||
        (/\bauctions?\b/i.test(title) && !repo.test(title)) ||
        (/co[ -]?operativ|sahakari/i.test(title) && /penalt|penali|section\s+35\s*a/i.test(title))) return false;
    return repo.test(title) ||
      /\b(?:monetary policy|mpc|liquidity|laf|d[ -]?sibs?|domestic systemically important banks?|banking regulation|regulatory|licen[cs](?:e|ing)|(?:issuance|issue) of bonds by banks|reports?|bulletin|statistical supplement|forward looking surveys)\b/i.test(title) ||
      /\bbanks?\b.*\b(?:directions|guidelines|regulations|framework)\b/i.test(title);
  }
  return /monetary (?:policy|operation)|banking regulation|liquidity|repo|reports?|मौद्रिक नीति|तरलता|नीतिगत दर|एकीकृत निर्देशन|प्रतिवेदन/u.test(title.toLowerCase());
}

export function selectCentralBanks(stories, previous, now) {
  const result = [];
  const byTime = (a, b) => b.publishedAt.localeCompare(a.publishedAt);
  const candidates = [...stories, ...previous].filter(story =>
    isCentral(story) && centralBankTopic(story) && Date.parse(story.publishedAt) <= now).sort(byTime);
  const alreadySelected = story => result.some(item =>
    linkKey(item.link) === linkKey(story.link) || titleKey(item.title) === titleKey(story.title));
  const fedRank = story => {
    const published = Date.parse(story.publishedAt);
    return published + (now - published <= 7 * 24 * hour && fedPolicy.test(story.title) ? 48 * hour : 0);
  };
  for (const source of centralSources) {
    const eligible = candidates.filter(story => story.source === source.name && !alreadySelected(story));
    if (source === fed) eligible.sort((a, b) => fedRank(b) - fedRank(a) || byTime(a, b));
    if (eligible[0]) result.push(eligible[0]);
  }
  for (const story of candidates) {
    if (result.length === 3) break;
    if (!alreadySelected(story) && result.filter(item => item.source === story.source).length < 2) result.push(story);
  }
  return result.sort(byTime).map(({ title, link, source, region, publishedAt }) =>
    ({ title, link, source, region, publishedAt }));
}

export function selectBrief(stories, previous, now) {
  stories = stories.filter(story => !isCentral(story) &&
    (story.region !== "Nepal" || nepaliFinance.test(story.title + " " + (story.snippet ?? ""))));
  previous = previous.filter(story => !isCentral(story) && (!isYahoo(story) || recent(story, now)));
  const selected = [];
  const available = story => !selected.some(item => linkKey(item.link) === linkKey(story.link) ||
    titleKey(item.title) === titleKey(story.title)) && selected.filter(item => item.source === story.source).length < 2;

  for (const [region, limit] of regionSlots) {
    const candidates = stories.filter(story => story.region === region && available(story));
    const start = selected.length;
    const fresh = rankStories(candidates, now, candidates.length);
    for (const story of [...fresh, ...previous.filter(item => item.region === region)]) {
      if (selected.length - start === limit) break;
      if (available(story)) selected.push(story);
    }
  }
  for (const story of rankStories([...stories, ...previous].filter(available), now)) {
    if (selected.length === 5) break;
    if (available(story)) selected.push(story);
  }
  return selected;
}

export async function refreshBrief(now = Date.now(), {
  key = process.env.NEWSDATA_API_KEY?.trim(), request = fetch,
  output = new URL("../data/news.json", import.meta.url),
} = {}) {
  const previous = JSON.parse(await readFile(output, "utf8"));
  const today = new Date(now).toISOString().slice(0, 10);
  const checkYahoo = previous.yahooCheckedOn !== today;
  const collect = async group => {
    const results = await Promise.allSettled(group.flatMap(source =>
      source.urls.map(async url => {
        try {
          const stories = await fetchFeed(url, source, request);
          if (source !== yahoo) return stories;
          const fresh = stories.filter(story => recent(story, now));
          if (!fresh.length) console.log("Yahoo Finance: skipped feed with no eligible headlines from the past 48 hours: " + url);
          return fresh;
        } catch (error) {
          console.warn(source.name + ": skipped " + url + " (" + error.message + ")");
          return [];
        }
      })
    ));
    return results.flatMap(result => result.value ?? []);
  };
  const [rssStories, bankStories, yahooStories, apiStories] = await Promise.all([
    collect(sources), collect(centralSources), checkYahoo ? collect([yahoo]) : [],
    key && checkYahoo ? fetchNewsData(key, request) : [],
  ]);
  if (!key) console.log("NewsData.io skipped (NEWSDATA_API_KEY is missing)");
  const stories = selectBrief([...rssStories, ...yahooStories, ...(apiStories ?? [])], previous.stories, now);
  const centralBanks = selectCentralBanks(bankStories,
    [...(previous.centralBanks ?? []), ...previous.stories.filter(isCentral)], now);
  const storiesChanged = JSON.stringify(previous.stories) !== JSON.stringify(stories);
  const banksChanged = JSON.stringify(previous.centralBanks) !== JSON.stringify(centralBanks);
  if (!checkYahoo && !storiesChanged && !banksChanged) return;
  const temporary = new URL(output.href + ".tmp");
  await writeFile(temporary, JSON.stringify({
    updatedAt: storiesChanged || banksChanged ? new Date(now).toISOString() : previous.updatedAt,
    yahooCheckedOn: checkYahoo ? today : previous.yahooCheckedOn,
    stories, centralBanks,
  }, null, 2) + "\n");
  await rename(temporary, output);
}
