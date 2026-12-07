const url = "https://raw.githubusercontent.com/dibaskhanal7-ai/Diwas/main/data/finance-hub.json";
const bundled = require("../data/finance-hub.json");

module.exports = async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
    if (!response.ok) throw new Error("Snapshot HTTP " + response.status);
    const snapshot = await response.json();
    if (!snapshot.values || !snapshot.providers || !Number.isFinite(Date.parse(snapshot.updatedAt))) {
      throw new Error("Invalid snapshot");
    }
    const { renderGlobalMarkets } = await import("../scripts/finance-hub-render.mjs");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Vercel-CDN-Cache-Control", "public, s-maxage=300");
    const latest = Date.parse(snapshot.updatedAt) >= Date.parse(bundled.updatedAt) ? snapshot : bundled;
    return res.status(200).json({ updatedAt: latest.updatedAt, html: renderGlobalMarkets(latest) });
  } catch (error) {
    console.warn("Finance Hub market snapshot unavailable", error.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(503).json({ error: "Market snapshot temporarily unavailable" });
  }
};
