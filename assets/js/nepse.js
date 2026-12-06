import { quoteDisplay, tickerStatus, validQuote } from "./market-display.mjs";

const strip = document.querySelector(".markets-strip");
const viewport = strip.querySelector(".markets-window");
const track = strip.querySelector(".markets-track");
const primary = track.querySelector(".markets-row");
const rows = [...track.querySelectorAll("[data-market]")];
const summary = [...strip.querySelectorAll(".markets-summary li")];
const status = strip.querySelector(".markets-status");
const statusText = status.querySelector(".markets-status-text");
const statusTip = strip.querySelector("#tickerTip");
const quoteTip = strip.querySelector("#marketQuoteTip");
const interval = 5 * 60_000;
const cacheKey = "portfolio-market-quotes-v2";
const baseline = JSON.parse(strip.querySelector("#market-close-data").textContent);
const entries = Object.entries(baseline);
const quoteDetails = new Map();
let latest = baseline;
let hovered;
let focusedIndex = -1;
let hoverTimer;
let statusPinned = false;
let statusHovered = false;
let statusFocused = false;
let statusDismissed = false;
let expiryTimer;

function chooseQuotes(received, previous) {
  return Object.fromEntries(entries.map(([id, original]) => {
    const quote = received?.[id];
    const saved = previous[id];
    if (validQuote(quote) && quote.symbol === original.symbol &&
        Date.parse(quote.asOf) >= Date.parse(saved.asOf)) return [id, quote];
    return [id, { ...saved, stale: true }];
  }));
}

function showQuoteTip() {
  const row = focusedIndex >= 0 ? primary.children[focusedIndex] : hovered;
  const show = row && statusTip.hidden;
  quoteTip.textContent = show ? quoteDetails.get(row.dataset.market) : "";
  quoteTip.hidden = !show;
  if (show) {
    const stripBox = strip.getBoundingClientRect();
    const rowBox = row.getBoundingClientRect();
    const left = rowBox.left + (rowBox.width - quoteTip.offsetWidth) / 2 - stripBox.left;
    quoteTip.style.insetInlineStart = Math.max(8, Math.min(left, stripBox.width - quoteTip.offsetWidth - 8)) + "px";
  }
}

function showStatusTip() {
  const show = !statusDismissed && (statusPinned || statusHovered || statusFocused);
  statusTip.hidden = !show;
  status.setAttribute("aria-expanded", String(show));
  strip.toggleAttribute("data-status-open", show);
  showQuoteTip();
}

function render() {
  clearTimeout(expiryTimer);
  const now = Date.now();
  const displays = new Map(entries.map(([id]) => [id, quoteDisplay(latest[id], now)]));
  for (const row of rows) {
    const id = row.dataset.market;
    const { direction, arrow, price, movement, state, detail } = displays.get(id);
    row.dataset.direction = direction;
    row.classList.toggle("is-stale", state === "Stale");
    row.querySelector(".markets-value").textContent = price;
    row.querySelector(".markets-arrow").textContent = arrow;
    row.querySelector(".markets-movement").textContent = movement;
    row.querySelector(".markets-quote-state").textContent = state;
    quoteDetails.set(id, latest[id].label + " · " + detail);
  }
  summary.forEach((item, index) => {
    const id = entries[index][0];
    const { price, movement, detail } = displays.get(id);
    item.textContent = latest[id].label + " " + price + ", " + movement + ". " + detail;
  });
  const timing = tickerStatus(Object.values(latest), now);
  statusText.textContent = timing.label;
  statusTip.querySelector(".markets-timing").textContent = timing.detail;
  showQuoteTip();
  const staleAt = Math.min(...Object.values(latest)
    .filter(quote => !quote.stale && quote.marketOpen)
    .map(quote => Date.parse(quote.asOf) + 30 * 60_000 + 1)
    .filter(expiry => expiry > now));
  if (!document.hidden && Number.isFinite(staleAt)) expiryTimer = setTimeout(render, staleAt - now);
}

try { latest = chooseQuotes(JSON.parse(localStorage.getItem(cacheKey)), baseline); } catch {}
latest = chooseQuotes(null, latest);
render();
strip.dataset.tickerReady = "";
rows.forEach(row => row.removeAttribute("title"));

const measure = new ResizeObserver(() => {
  const width = viewport.clientWidth;
  if (!width) return;
  track.style.setProperty("--viewport-width", width + "px");
  track.style.setProperty("--dur", primary.offsetWidth / 60 + "s");
  track.dataset.measured = "";
});
measure.observe(viewport);
measure.observe(primary);

track.addEventListener("pointerover", event => {
  const row = event.target.closest("[data-market]");
  if (!row) return;
  clearTimeout(hoverTimer);
  hovered = row;
  showQuoteTip();
});
track.addEventListener("pointerout", event => {
  if (!hovered || hovered.contains(event.relatedTarget)) return;
  hoverTimer = setTimeout(() => { hovered = undefined; showQuoteTip(); }, 120);
});
quoteTip.addEventListener("pointerenter", () => clearTimeout(hoverTimer));
quoteTip.addEventListener("pointerleave", () => { hovered = undefined; showQuoteTip(); });

viewport.addEventListener("keydown", event => {
  const steps = { ArrowLeft: -1, ArrowRight: 1, Home: 0, End: primary.children.length - 1 };
  if (!(event.key in steps)) return;
  event.preventDefault();
  if (focusedIndex >= 0) primary.children[focusedIndex].classList.remove("is-focused");
  const count = primary.children.length;
  const step = steps[event.key];
  focusedIndex = event.key === "Home" || event.key === "End" ? step :
    focusedIndex < 0 ? (step > 0 ? 0 : count - 1) : (focusedIndex + step + count) % count;
  const row = primary.children[focusedIndex];
  row.classList.add("is-focused");
  viewport.scrollLeft = row.offsetLeft - Math.max(0, (viewport.clientWidth - row.offsetWidth) / 2);
  showQuoteTip();
});
viewport.addEventListener("blur", () => {
  if (focusedIndex >= 0) primary.children[focusedIndex].classList.remove("is-focused");
  focusedIndex = -1;
  viewport.scrollLeft = 0;
  showQuoteTip();
});

const statusGroup = status.parentElement;
statusGroup.addEventListener("pointerenter", event => {
  if (event.pointerType === "touch") return;
  statusHovered = true;
  statusDismissed = false;
  showStatusTip();
});
statusGroup.addEventListener("pointerleave", () => {
  statusHovered = false;
  showStatusTip();
});
status.addEventListener("focus", () => {
  statusFocused = status.matches(":focus-visible");
  statusDismissed = false;
  showStatusTip();
});
status.addEventListener("blur", () => {
  statusFocused = false;
  showStatusTip();
});
status.addEventListener("click", () => {
  statusPinned = !statusPinned;
  statusDismissed = !statusPinned;
  showStatusTip();
});
document.addEventListener("pointerdown", event => {
  if (statusGroup.contains(event.target)) return;
  statusPinned = false;
  showStatusTip();
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape" || (statusTip.hidden && quoteTip.hidden)) return;
  statusPinned = false;
  statusDismissed = true;
  showStatusTip();
  if (focusedIndex >= 0) primary.children[focusedIndex].classList.remove("is-focused");
  focusedIndex = -1;
  hovered = undefined;
  showQuoteTip();
});

let timer;
let request;
let lastAttempt = 0;

function schedule() {
  clearTimeout(timer);
  if (!document.hidden) timer = setTimeout(refresh, Math.max(0, interval - (Date.now() - lastAttempt)));
}

async function refresh() {
  if (document.hidden || request) return;
  lastAttempt = Date.now();
  const controller = new AbortController();
  request = controller;
  try {
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(47_000)]);
    const response = await fetch("/api/markets", { signal });
    if (!response.ok) throw new Error("Market quotes unavailable");
    const { instruments } = await response.json();
    if (!instruments || typeof instruments !== "object") throw new Error("Invalid market quotes");
    latest = chooseQuotes(instruments, latest);
    try { localStorage.setItem(cacheKey, JSON.stringify(latest)); } catch {}
    render();
  } catch {
    if (controller.signal.aborted) return;
    latest = chooseQuotes(null, latest);
    render();
  } finally {
    request = undefined;
    schedule();
  }
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearTimeout(expiryTimer);
    if (request) lastAttempt = 0;
    request?.abort();
  } else {
    render();
  }
  schedule();
});
schedule();
