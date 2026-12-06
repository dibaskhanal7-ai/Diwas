(() => {
  const hero = document.querySelector(".finance-hero");
  const portrait = hero?.querySelector(".hero-portrait");
  const signoff = hero?.querySelector(".hero-signoff p");
  const topics = hero?.querySelector(".hero-focus");
  if (!portrait || !signoff || !topics) return;

  function ticker(lane, group) {
    const track = document.createElement("div");
    track.className = "hero-ticker-track";
    group.classList.add("hero-ticker-group");
    const copy = group.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.append(group, copy);
    lane.classList.add("hero-ticker");
    lane.append(track);
  }

  const topicsLane = document.createElement("div");
  topicsLane.className = "hero-topics-lane";
  topics.before(topicsLane);
  ticker(topicsLane, topics);

  const phrases = signoff.textContent.trim().split(/(?<=\.)\s+/);
  const mottoLane = document.createElement("div");
  mottoLane.className = "hero-motto-lane";
  const motto = signoff.cloneNode(false);
  motto.className = "hero-mantra";
  phrases.forEach((phrase) => {
    const item = document.createElement("span");
    item.textContent = phrase.replace(/\.$/, "");
    motto.append(item, " ");
  });
  signoff.replaceWith(mottoLane);
  ticker(mottoLane, motto);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return;

  canvas.className = "portrait-network";
  canvas.setAttribute("aria-hidden", "true");
  portrait.prepend(canvas);
  portrait.classList.add("has-network");

  // Normalized coordinates keep the same composition at every portrait size.
  const anchors = [[.09,.22],[.23,.06],[.57,.1],[.82,.18],[.95,.35],[.91,.61],[.73,.88],[.48,.94],[.18,.81],[.06,.58],[.32,.69],[.69,.45]];
  const edges = [[0,1],[0,3],[0,9],[1,2],[2,3],[2,11],[3,4],[3,11],[4,5],[5,6],[5,11],[6,7],[6,10],[7,8],[8,9],[8,10],[9,10],[10,11]];
  const colors = ["#138694", "#cf6b68", "#5751aa"];
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(any-pointer: fine)");
  let onscreen = true;
  let frame = 0;
  let elapsed = 0;
  let lastTime = 0;
  let width = 0;
  let height = 0;
  let pointerX = 0;
  let pointerY = 0;

  function draw() {
    context.clearRect(0, 0, width, height);
    const time = elapsed / 1000;
    const points = anchors.map(([x,y], index) => [
      width * (x + Math.sin(time * .73 + index * 1.4) * .024 + pointerX * .022),
      height * (y + Math.cos(time * .62 + index * 1.15) * .025 + pointerY * .022)
    ]);
    edges.forEach(([from,to], index) => {
      context.beginPath();
      context.moveTo(...points[from]);
      context.lineTo(...points[to]);
      context.globalAlpha = index % 3 === 0 ? .46 : .22;
      context.strokeStyle = colors[index % colors.length];
      context.lineWidth = index % 3 === 0 ? 1.3 : 1;
      context.stroke();
    });
    points.forEach(([x,y], index) => {
      context.beginPath();
      context.arc(x, y, index % 3 === 0 ? 3.6 : 2.45, 0, Math.PI * 2);
      context.fillStyle = colors[index % colors.length];
      context.globalAlpha = .88;
      context.fill();
    });
    context.globalAlpha = 1;
  }

  function tick(time) {
    if (lastTime) elapsed += Math.min(50, time - lastTime);
    lastTime = time;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    const stop = reducedMotion.matches || document.hidden || !onscreen;
    hero.classList.toggle("hero-motion-paused", stop);
    if (stop) {
      pointerX = 0;
      pointerY = 0;
      draw();
    } else {
      frame = requestAnimationFrame(tick);
    }
  }

  function resize() {
    const bounds = portrait.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }

  portrait.addEventListener("pointermove", (event) => {
    if (paused || reducedMotion.matches || !finePointer.matches || event.pointerType !== "mouse") return;
    const bounds = portrait.getBoundingClientRect();
    pointerX = (event.clientX - bounds.left) / bounds.width - .5;
    pointerY = (event.clientY - bounds.top) / bounds.height - .5;
  });
  portrait.addEventListener("pointerleave", () => { pointerX = pointerY = 0; });
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(portrait);
  else window.addEventListener("resize", resize);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      sync();
    }).observe(hero);
  }
  reducedMotion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  resize();
  sync();
})();
