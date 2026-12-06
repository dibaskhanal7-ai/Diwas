function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link({label, href, download}, className) {
  const anchor = element("a", label, className);
  anchor.href = href;
  if (download) anchor.download = "";
  return anchor;
}

function card(item) {
  const node = element("article", null, "card reveal");
  node.append(element("h3", item.title));
  const meta = [item.subtitle, item.period].filter(Boolean).join(" · ");
  if (meta) node.append(element("p", meta, "card-meta"));
  if (item.description) node.append(element("p", item.description));
  if (item.link) node.append(link(item.link));
  return node;
}

function renderSection(section, profile) {
  const node = element("section", null, "section " + section.kind);
  node.id = section.id;
  const copy = element("div", null, "section-copy reveal");
  const heading = element(section.kind === "hero" ? "h1" : "h2", section.title);
  heading.id = section.id + "-title";
  node.setAttribute("aria-labelledby", heading.id);
  copy.append(heading);
  if (section.summary) copy.append(element("p", section.summary, "summary"));
  for (const paragraph of section.paragraphs ?? []) copy.append(element("p", paragraph));
  if (section.actions) {
    const actions = element("div", null, "actions");
    section.actions.forEach((action, index) => actions.append(link(action, index === 0 ? "button primary" : "button")));
    copy.append(actions);
  }
  node.append(copy);
  if (section.kind === "hero") {
    const photo = element("img", null, "portrait reveal");
    Object.assign(photo, profile.portrait, {loading: "lazy", decoding: "async"});
    node.append(photo);
  }
  if (section.items) {
    const grid = element("div", null, "cards-grid");
    section.items.forEach((item, index) => {
      const entry = card(item);
      entry.style.setProperty("--stagger", index % 4);
      grid.append(entry);
    });
    node.append(grid);
  }
  if (section.links) {
    const list = element("ul", null, "contact-list reveal");
    section.links.forEach((contact) => {
      const item = element("li");
      if (contact.href) item.append(link(contact));
      else item.append(element("span", contact.label + " · " + contact.value, "placeholder"));
      list.append(item);
    });
    node.append(list);
  }
  return node;
}

function configureNavigation(sections, links, menu, nav) {
  const compact = matchMedia("(max-width: 52rem)");
  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    nav.hidden = compact.matches && !open;
  }
  menu.addEventListener("click", () => setMenu(nav.hidden));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && compact.matches && !nav.hidden) {
      setMenu(false);
      menu.focus();
    }
  });
  nav.addEventListener("click", (event) => {
    const anchor = event.target.closest("a");
    if (!anchor || !compact.matches) return;
    setMenu(false);
    const target = document.getElementById(anchor.hash.slice(1));
    target.tabIndex = -1;
    target.focus({preventScroll: true});
  });
  compact.addEventListener("change", () => setMenu(false));
  setMenu(false);

  const header = document.querySelector("header");
  const progress = document.querySelector(".scroll-progress");
  let active;
  let frame;
  function update() {
    frame = undefined;
    const offset = header.offsetHeight + 32;
    const bottom = document.documentElement.scrollHeight - innerHeight;
    let next = sections.findLastIndex((section) => section.getBoundingClientRect().top <= offset);
    if (bottom > 0 && scrollY >= bottom - 2) next = sections.length - 1;
    next = Math.max(0, next);
    if (next !== active) {
      links[active]?.removeAttribute("aria-current");
      links[next].setAttribute("aria-current", "location");
      active = next;
    }
    progress.style.setProperty("--progress", bottom > 0 ? Math.min(1, Math.max(0, scrollY / bottom)) : 0);
  }
  function schedule() {
    if (frame === undefined) frame = requestAnimationFrame(update);
  }
  window.addEventListener("scroll", schedule, {passive: true});
  window.addEventListener("resize", schedule);
  update();
}

function configureTheme(button) {
  const system = matchMedia("(prefers-color-scheme: dark)");
  let choice;
  try { choice = localStorage.getItem("diwas-theme"); } catch {}
  function apply() {
    const dark = choice === "dark" || (choice !== "light" && system.matches);
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    button.setAttribute("aria-pressed", String(dark));
  }
  button.addEventListener("click", () => {
    choice = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("diwas-theme", choice); } catch {}
    apply();
  });
  system.addEventListener("change", apply);
  apply();
}

function configureReveals() {
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("entered");
      observer.unobserve(entry.target);
    });
  });
  document.querySelectorAll(".reveal").forEach((node) => observer.observe(node));
}

async function start() {
  const main = document.querySelector("main");
  const response = await fetch("data/content.json");
  if (!response.ok) throw new Error("Unable to load portfolio content");
  const {profile, seo, ui, sections} = await response.json();
  document.title = seo.title;
  document.querySelector('meta[name="description"]').content = seo.description;
  document.querySelector(".skip").textContent = ui.skip;
  const header = document.querySelector(".header-inner");
  const nav = element("nav");
  nav.id = "navigation";
  nav.setAttribute("aria-label", ui.nav);
  const links = sections.map(({id, nav: label}) => link({label, href: "#" + id}));
  nav.append(...links);
  const menu = element("button", ui.menu, "menu");
  menu.setAttribute("aria-controls", nav.id);
  const theme = element("button", ui.theme, "theme");
  const brand = link({label: profile.name, href: "#" + sections[0].id}, "brand");
  header.append(brand, menu, nav, theme);
  const nodes = sections.map((section) => renderSection(section, profile));
  main.replaceChildren(...nodes);
  document.querySelector("footer").textContent = profile.copyright;
  configureTheme(theme);
  configureReveals();
  const target = document.getElementById(location.hash.slice(1));
  if (target) target.scrollIntoView({behavior: "instant"});
  configureNavigation(nodes, links, menu, nav);
}

start().catch(() => {
  document.querySelector("main").replaceChildren(element("p", "The portfolio could not load. Please refresh and try again."));
});
