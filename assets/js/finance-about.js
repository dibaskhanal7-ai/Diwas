(() => {
  const about = document.querySelector(".finance-about");
  if (!about) return;

  const location = about.querySelector(".about-location");
  const pill = location.querySelector("button");
  const clock = location.querySelector("time");
  const formatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", second: "2-digit",
  });
  let timer;
  function updateClock() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = formatter.format(now) + " IST";
  }
  function syncClock() {
    clearInterval(timer);
    if (!location.matches(":hover, :focus-within")) return;
    updateClock();
    timer = setInterval(updateClock, 1000);
  }
  location.addEventListener("pointerenter", syncClock);
  location.addEventListener("pointerleave", syncClock);
  location.addEventListener("focusin", syncClock);
  location.addEventListener("focusout", () => queueMicrotask(syncClock));
  pill.addEventListener("click", syncClock);
  updateClock();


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
  for (const target of [heading, keywords, chips, location]) observer.observe(target);
})();
