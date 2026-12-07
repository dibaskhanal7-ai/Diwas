const categoryLabels = new Map([
  ["education", "Education"],
  ["experience", "Experience"],
  ["credentials", "Credentials"],
]);

const escape = text => text.replace(/[&<>"']/g, character =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);

export function renderJourney(milestones) {
  const categories = [...categoryLabels].map(([id, label]) =>
    `<a class="journey-category" href="#${id}" data-category="${id}">${label}</a>`).join("");
  const seen = new Set();
  const stops = milestones.map(item => {
    const { category, title, date, datetime, logo, role, context, result, notes, details, certificate } = item;
    const label = categoryLabels.get(category);
    const anchor = seen.has(category) ? "" : ` id="${category}"`;
    seen.add(category);
    const dateMarkup = datetime
      ? `<time datetime="${escape(datetime)}">${escape(date)}</time>`
      : `<span>${escape(date)}</span>`;
    const action = category === "experience" ? "Internship details" : "Key learnings";
    const detailMarkup = !details?.length ? "" : `<details class="journey-details">
      <summary>${action}<span class="visually-hidden"> for ${escape(title)}</span><span class="journey-chevron" aria-hidden="true"></span><span class="journey-preview" aria-hidden="true">${escape(details[0])}</span></summary>
      ${details.length === 1 ? `<p>${escape(details[0])}</p>` : `<ul>${details.map(detail => `<li>${escape(detail)}</li>`).join("")}</ul>`}
    </details>`;
    const certificateLink = !certificate ? "" : `<a class="journey-certificate" href="${escape(certificate)}">View certificate<span class="visually-hidden"> for ${escape(title)}</span> <span aria-hidden="true">↗</span></a>`;

    return `<li class="journey-stop" data-category="${category}"${anchor}>
      <span class="journey-node"><img src="${escape(logo)}" alt="" width="64" height="64" loading="lazy" decoding="async"></span>
      <article class="journey-card">
        <div class="journey-meta"><span class="journey-category">${label}</span>${dateMarkup}</div>
        <h3>${escape(title)}</h3>
        ${role ? `<p class="journey-role">${escape(role)}</p>` : ""}
        ${context ? `<p class="journey-context">${escape(context)}</p>` : ""}
        ${result ? `<p class="journey-result">${escape(result)}</p>` : ""}
        ${notes ? `<p class="journey-note">${escape(notes)}</p>` : ""}
        ${detailMarkup}
        ${certificateLink}
      </article>
    </li>`;
  }).join("\n");

  return `<section id="journey" class="wrap section journey" aria-labelledby="journey-title">
    <header class="journey-header">
      <div>
        <h2 id="journey-title">My Journey</h2>
        <p>Education, credentials, and internships in capital markets, client operations, and corporate finance.</p>
      </div>
      <nav class="journey-categories" aria-label="Jump to a journey category">${categories}</nav>
    </header>
    <div class="journey-map">
      <svg class="journey-line" aria-hidden="true" focusable="false">
        <path class="journey-track"></path>
        <path class="journey-progress" pathLength="1"></path>
      </svg>
      <ol class="journey-stops" role="list">${stops}</ol>
    </div>
    <p id="credentials-endorsements" class="journey-download"><a class="button primary" href="assets/downloads/diwas-khanal-executive-cv.pdf" download>Download Executive CV</a></p>
  </section>`;
}
