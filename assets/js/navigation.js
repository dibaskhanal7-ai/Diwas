{
  const root = document.documentElement;
  const toggle = document.querySelector("#theme");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const storageKey = "diwas-portfolio-theme";

  function updateToggle() {
    const dark = (root.dataset.theme ?? (systemDark.matches ? "dark" : "light")) === "dark";
    toggle.setAttribute("aria-pressed", String(dark));
  }

  try {
    const savedTheme = localStorage.getItem(storageKey);
    if (savedTheme === "dark" || savedTheme === "light") {
      root.dataset.theme = savedTheme;
    }
  } catch {
    // The theme still works for the current page when storage is unavailable.
  }

  toggle.addEventListener("click", () => {
    const theme = toggle.getAttribute("aria-pressed") === "true" ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      localStorage.setItem(storageKey, theme);
    } catch {
      // The current page already reflects the selection.
    }
    updateToggle();
  });

  systemDark.addEventListener("change", updateToggle);
  updateToggle();
  toggle.hidden = false;
}

const header = document.querySelector(".header");
const menu = document.querySelector("#site-menu");
const siteLinks = document.querySelector("#site-links");
const executiveNav = siteLinks?.matches(".exec-navigation");
const compact = window.matchMedia(executiveNav ? "(max-width: 56rem)" : "(max-width: 48rem)");
const sectionLinks = [...document.querySelectorAll("#site-links a, .case-contents a")]
  .filter(link => link.pathname === location.pathname && link.hash)
  .map((link) => ({ link, target: document.getElementById(link.hash.slice(1)) }))
  .filter(({ target }) => target);

if (menu && siteLinks) {
  const groups = [...siteLinks.querySelectorAll(".exec-group")];
  const isOpen = () => menu.getAttribute("aria-expanded") === "true";
  const openGroup = () => groups.find(group => group.open);

  function setMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.title = open ? "Close menu" : "Open menu";
    siteLinks.hidden = compact.matches && !open;
    if (!open) groups.forEach(group => { group.open = false; });
  }

  for (const group of groups) {
    const summary = group.querySelector("summary");
    const syncExpanded = () => summary.setAttribute("aria-expanded", String(group.open));
    group.addEventListener("toggle", syncExpanded);
    syncExpanded();
  }

  function syncMenu() {
    const focusWasInNavigation = siteLinks.contains(document.activeElement);
    menu.hidden = !compact.matches;
    if (compact.matches && focusWasInNavigation) menu.focus();
    setMenu(false);
  }

  siteLinks.dataset.ready = "";
  syncMenu();
  compact.addEventListener("change", syncMenu);
  menu.addEventListener("click", () => {
    const opening = !isOpen();
    setMenu(opening);
    if (opening) siteLinks.querySelector("summary, a")?.focus();
  });

  siteLinks.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const group = link.closest(".exec-group");
    const destination = link.pathname === location.pathname && link.hash
      ? document.getElementById(link.hash.slice(1)) : null;

    setMenu(false);
    if (destination) {
      if (!destination.hasAttribute("tabindex")) destination.setAttribute("tabindex", "-1");
      destination.focus({ preventScroll: true });
    } else if (compact.matches) {
      menu.focus({ preventScroll: true });
    } else {
      group?.querySelector("summary").focus({ preventScroll: true });
    }
  });

  document.addEventListener("click", event => {
    if (!siteLinks.contains(event.target) && !menu.contains(event.target)) setMenu(false);
  });

  header.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const group = openGroup();
    if (group) {
      event.preventDefault();
      group.open = false;
      group.querySelector("summary").focus();
    } else if (isOpen()) {
      event.preventDefault();
      setMenu(false);
      menu.focus();
    }
  });
}

header.classList.add("has-reading-progress");
let frame = 0;
let currentLink;
let currentHeaderHeight;
let currentProgress;

function updateNavigation() {
  frame = 0;
  const root = document.documentElement;
  const range = root.scrollHeight - root.clientHeight;
  const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
  const headerBottom = Math.ceil(header.getBoundingClientRect().bottom);
  const threshold = headerBottom + 40;
  const active = executiveNav
    ? sectionLinks.reduce((nearest, entry) => {
      const top = entry.target.getBoundingClientRect().top;
      return top <= threshold && (!nearest || top > nearest.top) ? { link: entry.link, top } : nearest;
    }, null)
    : (range > 0 && window.scrollY >= range - 1 ? sectionLinks.at(-1)
      : sectionLinks.findLast(({ target }) => target.getBoundingClientRect().top <= threshold));
  const nextLink = active?.link;

  if (currentHeaderHeight !== headerBottom) {
    root.style.setProperty("--header-height", headerBottom + "px");
    currentHeaderHeight = headerBottom;
  }
  if (currentProgress !== progress) {
    header.style.setProperty("--reading-progress", String(progress));
    currentProgress = progress;
  }
  if (currentLink !== nextLink) {
    currentLink?.removeAttribute("aria-current");
    nextLink?.setAttribute("aria-current", "location");
    currentLink = nextLink;
  }
}

function scheduleNavigationUpdate() {
  if (!frame) frame = requestAnimationFrame(updateNavigation);
}

window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleNavigationUpdate);
window.addEventListener("hashchange", scheduleNavigationUpdate);
if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(scheduleNavigationUpdate);
  observer.observe(header);
  observer.observe(document.querySelector("main"));
}
updateNavigation();
