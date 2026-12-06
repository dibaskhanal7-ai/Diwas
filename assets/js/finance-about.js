(() => {
  const about = document.querySelector(".finance-about");
  if (!about) return;

  const heading = about.querySelector("#about-title");
  const highlighted = heading.querySelector("span");
  let wordIndex = 0;
  for (const parent of [heading, highlighted]) {
    for (const node of [...parent.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const words = document.createDocumentFragment();
      for (const part of node.textContent.split(/(\s+)/)) {
        if (!part.trim()) {
          words.append(part);
          continue;
        }
        const word = document.createElement("span");
        word.className = "about-word";
        word.style.setProperty("--about-delay", (wordIndex++ * 37) + "ms");
        word.textContent = part;
        words.append(word);
      }
      node.replaceWith(words);
    }
  }
  highlighted.classList.add("about-underlined");

  const destinations = ["projects", "experience", "research"];
  const focusItems = [...about.querySelectorAll(".about-strengths li")];
  focusItems.slice(0, destinations.length).forEach((item, index) => {
    const link = document.createElement("a");
    link.href = "#" + destinations[index];
    link.append(...item.childNodes);
    item.append(link);
    item.classList.add("about-chip");
    item.style.setProperty("--about-delay", (index * 82) + "ms");
  });

  const location = document.createElement("span");
  location.className = "about-location";
  const pill = document.createElement("button");
  pill.type = "button";
  pill.className = "about-location-pill";
  pill.textContent = "Pune, India";
  pill.setAttribute("aria-describedby", "about-pune-time");
  const clock = document.createElement("time");
  clock.id = "about-pune-time";
  clock.className = "about-location-time";
  location.append(pill, clock);
  about.querySelector(".about-copy").prepend(location);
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
  pill.addEventListener("click", updateClock);
  updateClock();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.add("about-entered");
        observer.unobserve(target);
      }
    }, {threshold: .18});
    for (const target of [heading, about.querySelector(".about-strengths"), location]) {
      observer.observe(target);
    }
  }
})();
