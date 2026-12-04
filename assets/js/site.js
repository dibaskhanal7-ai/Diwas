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
const researchQuery = document.querySelector("#research-query");
const emptyResearch = document.querySelector("#research-empty");
let selectedCategory = "all";

function updateResearchResults() {
  const terms = researchQuery.value.trim().toLowerCase().split(/\s+/);
  let matches = 0;
  entries.forEach((entry) => {
    const categoryMatches = selectedCategory === "all" || entry.dataset.category === selectedCategory;
    const text = entry.textContent.toLowerCase();
    entry.hidden = !categoryMatches || !terms.every((term) => text.includes(term));
    if (!entry.hidden) matches += 1;
  });
  emptyResearch.hidden = matches > 0;
}

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;

  filterButtons.forEach((option) => {
    option.setAttribute("aria-pressed", String(option === button));
  });
  selectedCategory = button.dataset.filter;
  updateResearchResults();
});
researchQuery.addEventListener("input", updateResearchResults);
researchQuery.closest(".research-search").hidden = false;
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
  const line = role.closest(".hero-roles");
  const original = role.textContent;
  const phrases = ["a learner.", "an explorer."];
  let timer;
  let index = 0;

  function finish() {
    window.clearTimeout(timer);
    line.removeAttribute("data-playing");
    role.textContent = original;
  }

  function advance() {
    const phrase = phrases[index++];
    if (!phrase) {
      finish();
      return;
    }

    let length = 0;
    function type() {
      length += 1;
      role.textContent = phrase.slice(0, length);
      timer = window.setTimeout(length < phrase.length ? type : advance, length < phrase.length ? 45 : 850);
    }
    type();
  }

  reducedMotion.addEventListener("change", finish);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) finish();
  });
  if (!reducedMotion.matches && !document.hidden) {
    line.setAttribute("data-playing", "");
    timer = window.setTimeout(advance, 1050);
  }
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


{
  const startingAmount = document.querySelector("#compound-start");
  const contribution = document.querySelector("#compound-monthly");
  const rate = document.querySelector("#compound-rate");
  const years = document.querySelector("#compound-years");
  const rateValue = document.querySelector("#compound-rate-value");
  const yearsValue = document.querySelector("#compound-years-value");
  const balanceValue = document.querySelector("#compound-balance");
  const contributedValue = document.querySelector("#compound-contributed");
  const growthValue = document.querySelector("#compound-growth");
  const contributedBar = document.querySelector("#compound-contribution-bar");
  const growthBar = document.querySelector("#compound-growth-bar");
  const money = new Intl.NumberFormat("en-NP", { style: "currency", currency: "NPR", maximumFractionDigits: 0 });

  function updateCompounding() {
    const principal = Math.min(Number(startingAmount.max), Math.max(0, Number(startingAmount.value)));
    const monthly = Math.min(Number(contribution.max), Math.max(0, Number(contribution.value)));
    const annualRate = Number(rate.value);
    const totalYears = Number(years.value);
    const monthlyFactor = (1 + annualRate / 100) ** (1 / 12);
    const months = totalYears * 12;
    let balance = principal;
    for (let month = 0; month < months; month += 1) {
      balance = balance * monthlyFactor + monthly;
    }
    const contributed = principal + monthly * months;
    const growth = balance - contributed;
    rateValue.value = annualRate + "%";
    yearsValue.value = totalYears + (totalYears === 1 ? " year" : " years");
    rate.setAttribute("aria-valuetext", rateValue.value);
    years.setAttribute("aria-valuetext", yearsValue.value);
    balanceValue.textContent = money.format(balance);
    contributedValue.textContent = money.format(contributed);
    growthValue.textContent = money.format(growth);
    const share = balance > 0 ? contributed / balance * 100 : 0;
    contributedBar.style.width = share + "%";
    growthBar.style.width = (balance > 0 ? 100 - share : 0) + "%";
  }

  [startingAmount, contribution, rate, years].forEach((input) => {
    input.addEventListener("input", updateCompounding);
  });
  [startingAmount, contribution].forEach((input) => {
    input.addEventListener("change", () => {
      input.value = Math.min(Number(input.max), Math.max(0, Number(input.value)));
      updateCompounding();
    });
  });
  updateCompounding();
  document.querySelector("#compounding").hidden = false;
  document.querySelector("#compounding-link").hidden = false;
}

if (navigator.clipboard?.writeText) {
  const feedback = document.querySelector("#contact-feedback");
  document.querySelectorAll("[data-copy]").forEach((button) => {
    const contact = button.dataset.copyValue ?? button.previousElementSibling.textContent;
    button.hidden = false;
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(contact);
        feedback.textContent = (button.dataset.copy === "phone" ? "Phone number" : "Email address") + " copied.";
      } catch {
        feedback.textContent = "Couldn’t copy automatically. Select the contact text to copy it.";
      }
    });
  });
}

if ("IntersectionObserver" in window) {
  const topLink = document.querySelector("#back-to-top");
  new IntersectionObserver(([entry]) => {
    topLink.hidden = entry.isIntersecting || entry.boundingClientRect.top >= 0;
  }).observe(document.querySelector("#home"));

  const reveals = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      reveals.unobserve(target);
      if (!reducedMotion.matches) {
        target.animate([{ transform: "translateY(14px)" }, { transform: "translateY(0)" }], {
          duration: 420,
          easing: "ease-out",
        });
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll("main section > h2").forEach((heading) => reveals.observe(heading));
}
