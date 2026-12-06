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
  const phrases = [role.textContent.replace(/\.$/, ""), "a learner", "an explorer"];
  let timer;
  let index = 0;

  function advance() {
    index = (index + 1) % phrases.length;
    const phrase = phrases[index];
    let length = 0;

    function type() {
      length += 1;
      role.textContent = phrase.slice(0, length);
      timer = window.setTimeout(typeOrAdvance, length < phrase.length ? 42 : 2400);
    }

    function typeOrAdvance() {
      if (length < phrase.length) type();
      else advance();
    }

    type();
  }

  function syncRotation() {
    window.clearTimeout(timer);
    line.removeAttribute("data-playing");
    index = 0;
    role.textContent = phrases[0];
    if (reducedMotion.matches || document.hidden) return;
    line.setAttribute("data-playing", "");
    timer = window.setTimeout(advance, 2400);
  }

  reducedMotion.addEventListener("change", syncRotation);
  document.addEventListener("visibilitychange", syncRotation);
  syncRotation();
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
  document.querySelector(".compounding-calculator").hidden = false;
}

{
  const reveal = document.querySelector("#contact-reveal");
  const panel = document.querySelector("#contact-direct");
  const feedback = document.querySelector("#contact-feedback");

  if (typeof contactDetails !== "undefined") {
    reveal.hidden = false;
    reveal.addEventListener("click", () => {
      if (!panel.hasChildNodes()) {
        const phone = document.createElement("a");
        const email = document.createElement("a");
        phone.href = "tel:" + contactDetails.phoneLink.join("");
        phone.textContent = contactDetails.phoneDisplay.join("");
        email.href = "mailto:" + contactDetails.email.join("");
        email.textContent = contactDetails.email.join("");
        panel.append(phone, email);

        if (navigator.clipboard?.writeText) {
          const copy = document.createElement("button");
          copy.type = "button";
          copy.className = "copy-contact";
          copy.textContent = "Copy phone";
          copy.addEventListener("click", async () => {
            try {
              await navigator.clipboard.writeText(phone.textContent);
              feedback.textContent = "Phone number copied.";
            } catch {
              feedback.textContent = "Select the phone number to copy it.";
            }
          });
          panel.append(copy);
        }
      }
      panel.hidden = !panel.hidden;
      reveal.setAttribute("aria-expanded", String(!panel.hidden));
      reveal.textContent = panel.hidden ? "Show contact details" : "Hide contact details";
    });
  }
}

const topLink = document.querySelector("#back-to-top");
const homeSection = document.querySelector("#home");
if (topLink && homeSection) {
  topLink.textContent = "Top";
  topLink.setAttribute("aria-label", "Back to top");
  topLink.hidden = false;

  function syncTopLink() {
    const visible = homeSection.getBoundingClientRect().bottom <= 0;
    topLink.toggleAttribute("data-visible", visible);
    topLink.tabIndex = visible ? 0 : -1;
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(syncTopLink).observe(homeSection);
  } else {
    window.addEventListener("scroll", syncTopLink, { passive: true });
  }
  topLink.addEventListener("click", () => {
    const heading = homeSection.querySelector("h1");
    if (!heading) return;
    heading.tabIndex = -1;
    requestAnimationFrame(() => heading.focus({ preventScroll: true }));
  });
  syncTopLink();
}

if ("IntersectionObserver" in window) {
  if (!reducedMotion.matches && typeof Element.prototype.animate === "function") {
    const activeReveals = new Set();
    const reveals = new IntersectionObserver((entries, observer) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (reducedMotion.matches || target.contains(document.activeElement)) return;
        if (target.matches(".career-map")) {
          target.classList.add("is-drawing");
          return;
        }

        const siblings = target.querySelectorAll(":scope > .career-stop, :scope > .credential-card, :scope > li");
        const elements = siblings.length ? [...siblings].slice(0, 6) : [target];
        elements.forEach((element, index) => {
          const animation = element.animate(
            [{ opacity: .72, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }],
            { duration: 320, delay: index * 24, easing: "ease-out", fill: "backwards" },
          );
          activeReveals.add(animation);
          animation.finished.then(
            () => activeReveals.delete(animation),
            () => activeReveals.delete(animation),
          );
        });
      });
    }, { threshold: .08 });

    document.querySelectorAll(
      "main .section > h2, .career-heading, .career-map, #toolkit .grid, #credentials .grid",
    ).forEach((target) => reveals.observe(target));

    reducedMotion.addEventListener("change", () => {
      if (!reducedMotion.matches) return;
      for (const animation of activeReveals) animation.cancel();
      reveals.disconnect();
    });
  }
}
