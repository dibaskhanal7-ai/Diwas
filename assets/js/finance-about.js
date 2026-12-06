(() => {
  const about = document.querySelector(".finance-about");
  if (!about) return;

  const location = about.querySelector(".about-location");
  const pill = location.querySelector("button");
  const clocks = [
    { id: "about-nepal-time", zone: "Asia/Kathmandu", label: "NPT" },
    { id: "about-pune-time", zone: "Asia/Kolkata", label: "IST" },
  ].map(({ id, zone, label }) => ({
    element: location.querySelector("#" + id),
    formatter: new Intl.DateTimeFormat("en-IN", {
      timeZone: zone, hour: "numeric", minute: "2-digit", second: "2-digit",
    }),
    label,
  }));
  let timer;
  function updateClock() {
    const now = new Date();
    for (const { element, formatter, label } of clocks) {
      element.dateTime = now.toISOString();
      element.textContent = formatter.format(now) + " " + label;
    }
  }
  const timeCard = location.querySelector(".about-location-time");
  let hovered = false;
  let keyboardFocused = false;
  let tapped = false;

  function syncClock() {
    const open = hovered || keyboardFocused || tapped;
    if (open === location.hasAttribute("data-clock-open")) return;
    location.toggleAttribute("data-clock-open", open);
    pill.setAttribute("aria-expanded", String(open));
    timeCard.setAttribute("aria-hidden", String(!open));
    clearInterval(timer);
    if (open) {
      updateClock();
      timer = setInterval(updateClock, 1000);
    }
  }

  pill.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    syncClock();
  });
  pill.addEventListener("pointerleave", event => {
    if (event.pointerType !== "mouse") return;
    hovered = false;
    syncClock();
  });
  pill.addEventListener("focus", () => {
    keyboardFocused = pill.matches(":focus-visible");
    syncClock();
  });
  pill.addEventListener("blur", () => {
    keyboardFocused = false;
    syncClock();
  });
  pill.addEventListener("click", event => {
    if (event.detail === 0) {
      keyboardFocused = true;
    } else if ((event.pointerType && event.pointerType !== "mouse") || !hovered) {
      keyboardFocused = false;
      tapped = !tapped;
    }
    syncClock();
  });
  document.addEventListener("pointerdown", event => {
    if (location.contains(event.target)) return;
    tapped = false;
    keyboardFocused = false;
    syncClock();
  }, { passive: true });
  pill.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    hovered = false;
    tapped = false;
    keyboardFocused = false;
    syncClock();
  });

  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const heading = about.querySelector("#about-title");
  const keywords = about.querySelector(".about-keywords");
  const chips = about.querySelector(".about-chips");
  const words = document.createDocumentFragment();
  let index = 0;
  for (const part of heading.textContent.split(/(\s+)/)) {
    if (!part.trim()) {
      words.append(part);
      continue;
    }
    const word = document.createElement("span");
    word.className = "about-word";
    word.style.setProperty("--about-delay", (index++ * 38) + "ms");
    word.textContent = part;
    words.append(word);
  }
  heading.replaceChildren(words);

  [...chips.children].forEach((chip, index) => {
    chip.style.setProperty("--about-delay", (index * 85) + "ms");
  });

  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.classList.add("about-entered");
      observer.unobserve(target);
    }
  }, {threshold: .2});
  about.classList.add("about-motion");
  for (const target of [heading, keywords, chips]) observer.observe(target);
})();
