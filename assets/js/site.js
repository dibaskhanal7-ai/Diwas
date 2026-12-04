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

const filters = document.querySelector("#research-filters");
const entries = document.querySelectorAll("[data-category]");
const filterButtons = [...filters.querySelectorAll("button")];

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;

  filterButtons.forEach((option) => {
    option.setAttribute("aria-pressed", String(option === button));
  });
  entries.forEach((entry) => {
    entry.hidden = button.dataset.filter !== "all" && entry.dataset.category !== button.dataset.filter;
  });
});
filters.hidden = false;

const lenses = document.querySelector("#lenses");
const tabs = [...lenses.querySelectorAll("button")];
lenses.setAttribute("role", "tablist");

function selectTab(selected) {
  tabs.forEach((tab) => {
    const active = tab === selected;
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
  });
}

tabs.forEach((tab, index) => {
  tab.setAttribute("role", "tab");
  const panel = document.getElementById(tab.getAttribute("aria-controls"));
  panel.setAttribute("role", "tabpanel");
  panel.setAttribute("aria-labelledby", tab.id);
  panel.tabIndex = 0;
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    const destinations = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const destination = destinations[event.key];
    if (!Number.isInteger(destination)) return;

    event.preventDefault();
    selectTab(tabs[destination]);
    tabs[destination].focus();
  });
});
selectTab(tabs[0]);
lenses.hidden = false;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((items) => {
    items.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;

      observer.unobserve(target);
      const finalText = target.textContent;
      const value = Number.parseFloat(finalText);
      const percent = finalText.endsWith("%");
      const precision = percent ? 1 : 0;
      const visual = document.createElement("span");
      visual.setAttribute("aria-hidden", "true");
      target.textContent = "";
      const accessible = document.createElement("span");
      accessible.className = "visually-hidden";
      accessible.textContent = finalText;
      target.append(accessible, visual);
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / 600, 1);
        if (progress === 1 || reducedMotion.matches) {
          visual.textContent = finalText;
          return;
        }
        visual.textContent = (value * progress).toFixed(precision) + (percent ? "%" : "");
        requestAnimationFrame(tick);
      }

      visual.textContent = finalText;
      requestAnimationFrame(tick);
    });
  });
  document.querySelectorAll("[data-count]").forEach((stat) => observer.observe(stat));
}

{
  const role = document.querySelector("#hero-role");
  const control = document.querySelector("#hero-motion");
  const roles = [role.textContent, "a learner.", "an explorer."];
  const line = role.closest(".hero-roles");
  let index = 0;
  let timer;
  let paused = false;

  function stop() {
    window.clearTimeout(timer);
    line.removeAttribute("data-playing");
    role.textContent = roles[index];
  }

  function advance() {
    index = (index + 1) % roles.length;
    const phrase = roles[index];
    let length = 0;

    function type() {
      length += 1;
      role.textContent = phrase.slice(0, length);
      timer = window.setTimeout(length < phrase.length ? type : advance, length < phrase.length ? 64 : 2300);
    }

    type();
  }

  function syncMotion() {
    stop();
    control.hidden = reducedMotion.matches;
    control.textContent = paused ? "Resume animation" : "Pause animation";
    if (reducedMotion.matches || paused || document.hidden) return;
    line.setAttribute("data-playing", "");
    timer = window.setTimeout(advance, 2300);
  }

  control.addEventListener("click", () => {
    paused = !paused;
    syncMotion();
  });
  reducedMotion.addEventListener("change", syncMotion);
  document.addEventListener("visibilitychange", syncMotion);
  syncMotion();
}

{
  const portrait = document.querySelector(".hero-portrait");
  const hero = portrait.closest(".hero");
  const finePointer = window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
  let frame = 0;

  function resetPortrait() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    for (const property of ["portrait-x", "portrait-y", "portrait-rx", "portrait-ry", "backdrop-x", "backdrop-y"]) {
      portrait.style.removeProperty("--" + property);
    }
  }

  hero.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !finePointer.matches || reducedMotion.matches) return;
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => {
      const bounds = hero.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      const y = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
      portrait.style.setProperty("--portrait-x", (x * 9) + "px");
      portrait.style.setProperty("--portrait-y", (y * 7) + "px");
      portrait.style.setProperty("--portrait-rx", (-y * 6) + "deg");
      portrait.style.setProperty("--portrait-ry", (x * 8) + "deg");
      portrait.style.setProperty("--backdrop-x", (-x * 12) + "px");
      portrait.style.setProperty("--backdrop-y", (-y * 9) + "px");
    });
  }, { passive: true });

  hero.addEventListener("pointerleave", resetPortrait);
  hero.addEventListener("pointercancel", resetPortrait);
  window.addEventListener("blur", resetPortrait);
  reducedMotion.addEventListener("change", resetPortrait);
  finePointer.addEventListener("change", resetPortrait);
}
