const header = document.querySelector(".header");
const menu = document.querySelector("#site-menu");
const siteLinks = document.querySelector("#site-links");
const compact = window.matchMedia("(max-width: 48rem)");
const sectionLinks = [...document.querySelectorAll("#site-links a, .case-contents a")]
  .map((link) => ({ link, target: document.getElementById(link.hash.slice(1)) }))
  .filter(({ target }) => target);

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  siteLinks.hidden = compact.matches && !open;
}

if (menu && siteLinks) {
  function syncMenu() {
    menu.hidden = !compact.matches;
    if (compact.matches && siteLinks.contains(document.activeElement)) menu.focus();
    setMenu(false);
  }
  syncMenu();
  compact.addEventListener("change", syncMenu);
  menu.addEventListener("click", () => {
    setMenu(menu.getAttribute("aria-expanded") !== "true");
  });
  siteLinks.addEventListener("click", (event) => {
    if (!compact.matches || !event.target.closest("a")) return;
    menu.focus({ preventScroll: true });
    setMenu(false);
  });
  header.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menu.getAttribute("aria-expanded") !== "true") return;
    setMenu(false);
    menu.focus();
  });
}

header.classList.add("has-reading-progress");
let frame = 0;

function updateNavigation() {
  frame = 0;
  const root = document.documentElement;
  const scrollRange = root.scrollHeight - root.clientHeight;
  const progress = scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0;
  header.style.setProperty("--reading-progress", String(progress));

  const headerBottom = header.getBoundingClientRect().bottom;
  root.style.setProperty("--header-height", Math.ceil(headerBottom) + "px");
  const active = progress >= 0.999
    ? sectionLinks.at(-1)
    : sectionLinks.findLast(({ target }) => target.getBoundingClientRect().top <= headerBottom + 64);
  sectionLinks.forEach((section) => {
    if (section === active) section.link.setAttribute("aria-current", "location");
    else section.link.removeAttribute("aria-current");
  });
}

function scheduleNavigationUpdate() {
  if (!frame) frame = requestAnimationFrame(updateNavigation);
}

window.addEventListener("scroll", scheduleNavigationUpdate, { passive: true });
window.addEventListener("resize", scheduleNavigationUpdate);
if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(scheduleNavigationUpdate);
  observer.observe(header);
  observer.observe(document.querySelector("main"));
}
updateNavigation();
