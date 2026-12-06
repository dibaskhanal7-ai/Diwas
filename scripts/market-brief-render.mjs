const day = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kathmandu", day: "numeric", month: "short", year: "numeric",
});
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto", style: "short" });
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = value => String(value).replace(/[&<>"']/g, character => entities[character]);

function age(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(value)) / 60000));
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 1440) return relative.format(-Math.floor(minutes / 60), "hour");
  return relative.format(-Math.floor(minutes / 1440), "day");
}

export function renderMarketBrief({ updatedAt, stories }) {
  const rows = stories.slice(0, 5).map(story => {
    const url = new URL(story.link);
    if (url.protocol !== "https:" || url.username || url.password) throw new Error("Invalid Market Brief story URL");
    const publishedAt = escape(story.publishedAt);
    const publishedDate = day.format(new Date(story.publishedAt));
    const credit = (story.region ? escape(story.region) + " · " : "") + escape(story.source) + (story.author ? " · " + escape(story.author) : "");
    const license = story.license === "https://creativecommons.org/licenses/by/3.0/"
      ? ' · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a> · Excerpt'
      : "";
    return '            <li><a href="' + escape(url.href) + '" target="_blank" rel="noopener noreferrer">'
      + escape(story.title) + '</a><p class="market-brief-meta">' + credit + license
      + ' · <time datetime="' + publishedAt + '" title="' + publishedDate + '" data-market-brief-age>' + escape(age(story.publishedAt))
      + '</time> · ' + publishedDate + '</p><p class="market-brief-snippet">' + escape(story.snippet) + '</p></li>';
  }).join("\n");
  const isOlderBrief = stories.some(story => Date.now() - Date.parse(story.publishedAt) > 48 * 3600000);
  const date = updatedAt
    ? ' · Last updated <time datetime="' + escape(updatedAt) + '">' + day.format(new Date(updatedAt)) + '</time>'
    : ' · Awaiting first update';
  return [
    '<section class="market-brief" aria-labelledby="market-brief-title">',
    '          <h3 id="market-brief-title">Market Brief</h3>',
    '          <p class="market-brief-meta">Updated daily · Links go to the original publishers' + date + '</p>',
    ...(isOlderBrief ? ['          <p class="market-brief-meta">Some markets are showing their latest available stories. See each publication date.</p>'] : []),
    rows ? '          <ol class="market-brief-list">\n' + rows + '\n          </ol>'
      : '          <p class="market-brief-empty">No recent stories available.</p>',
    '        </section>',
  ].join("\n");
}
