const { createHash } = require("node:crypto");
const { selectQuotes, applyQuotes } = require("../lib/market-quotes");
const { refreshQuotes } = require("../lib/market-upstream");
const bundled = require("../data/finance-hub.json");

const cacheMs = 5 * 60_000;
let cached;
let pending;

async function latestSnapshot() {
  const branch = process.env.VERCEL_ENV === "preview" ? process.env.VERCEL_GIT_COMMIT_REF : "main";
  if (!branch) return bundled;
  try {
    const url = "https://raw.githubusercontent.com/dibaskhanal7-ai/Diwas/refs/heads/" + branch.split("/").map(encodeURIComponent).join("/") + "/data/finance-hub.json";
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!response.ok) return bundled;
    const snapshot = await response.json();
    return snapshot.values && snapshot.providers && Date.parse(snapshot.updatedAt) >= Date.parse(bundled.updatedAt)
      ? snapshot : bundled;
  } catch {
    return bundled;
  }
}

async function refresh() {
  const { renderGlobalMarkets } = await import("../scripts/finance-hub-render.mjs");
  const snapshot = await latestSnapshot();
  const previous = { ...snapshot.quotes, ...cached?.upstream };
  // The persisted or cached feed record is retained if either upstream is unavailable.
  const upstream = await refreshQuotes(previous);
  const instruments = selectQuotes(snapshot, upstream);
  const revision = createHash("sha256").update(JSON.stringify([snapshot.updatedAt, instruments])).digest("hex");
  return {
    upstream,
    payload: { instruments, updatedAt: snapshot.updatedAt, revision, html: renderGlobalMarkets(applyQuotes(snapshot, instruments)) },
    expires: Date.now() + cacheMs,
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  if (!cached || cached.expires <= Date.now()) {
    pending ||= refresh().then(result => { cached = result; }).finally(() => { pending = undefined; });
    await pending;
  }
  const remaining = Math.max(0, Math.floor((cached.expires - Date.now()) / 1000));
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("Vercel-CDN-Cache-Control", "public, max-age=" + remaining);
  return res.status(200).json(cached.payload);
};
