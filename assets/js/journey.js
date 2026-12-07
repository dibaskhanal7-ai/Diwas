const map = document.querySelector(".journey-map");

if (map && "ResizeObserver" in window) {
  const svg = map.querySelector(".journey-line");
  const track = svg.querySelector(".journey-track");
  const progress = svg.querySelector(".journey-progress");
  const stops = [...map.querySelectorAll(".journey-stop")];
  const nodes = stops.map(stop => stop.querySelector(".journey-node"));
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const animations = new Set();
  let points = [];
  let length = 0;
  let activeStop;
  let frame = 0;

  function drawProgress() {
    frame = 0;
    const focus = innerHeight * .64 - map.getBoundingClientRect().top;
    let drawn = length;
    let nextStop;

    if (!motion.matches && length) {
      const firstY = points[0].y;
      const lastY = points.at(-1).y;
      if (focus <= firstY) {
        drawn = 0;
      } else if (focus < lastY) {
        let from = 0;
        let to = length;
        for (let step = 0; step < 12; step++) {
          const middle = (from + to) / 2;
          if (track.getPointAtLength(middle).y < focus) from = middle;
          else to = middle;
        }
        drawn = (from + to) / 2;
      }
      if (focus >= firstY - 80 && focus <= lastY + 80) {
        const nearest = points.reduce((best, point, index) =>
          Math.abs(point.y - focus) < Math.abs(points[best].y - focus) ? index : best, 0);
        nextStop = stops[nearest];
      }
    }

    progress.style.strokeDashoffset = length ? 1 - drawn / length : 0;
    if (nextStop !== activeStop) {
      activeStop?.removeAttribute("data-active");
      nextStop?.setAttribute("data-active", "");
      activeStop = nextStop;
    }
  }

  function positionPath() {
    const bounds = map.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !nodes.length) return;
    points = nodes.map(node => {
      const box = node.getBoundingClientRect();
      return { x: box.left + box.width / 2 - bounds.left, y: box.top + box.height / 2 - bounds.top };
    });
    let path = `M ${points[0].x} ${points[0].y}`;
    for (const [index, point] of points.slice(1).entries()) {
      const previous = points[index];
      const bend = (previous.y + point.y) / 2;
      path += ` C ${previous.x} ${bend} ${point.x} ${bend} ${point.x} ${point.y}`;
    }
    svg.setAttribute("viewBox", `0 0 ${bounds.width} ${bounds.height}`);
    track.setAttribute("d", path);
    progress.setAttribute("d", path);
    length = track.getTotalLength();
    scheduleProgress();
  }

  function scheduleProgress() {
    if (!frame) frame = requestAnimationFrame(drawProgress);
  }

  map.dataset.drawn = "";
  positionPath();
  const resize = new ResizeObserver(positionPath);
  resize.observe(map);
  stops.forEach(stop => resize.observe(stop));
  addEventListener("scroll", scheduleProgress, { passive: true });
  addEventListener("resize", scheduleProgress, { passive: true });

  if ("IntersectionObserver" in window && !motion.matches && "animate" in Element.prototype) {
    const reveal = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        if (motion.matches || target.contains(document.activeElement)) continue;
        const animation = target.animate(
          [{ opacity: .76, transform: "translateY(7px)" }, { opacity: 1, transform: "translateY(0)" }],
          { duration: 310, easing: "ease-out" },
        );
        animations.add(animation);
        animation.finished.then(() => animations.delete(animation), () => animations.delete(animation));
      }
    }, { threshold: .18 });
    map.querySelectorAll(".journey-card").forEach(card => reveal.observe(card));
  }

  motion.addEventListener("change", () => {
    if (motion.matches) for (const animation of animations) animation.cancel();
    scheduleProgress();
  });

  for (const details of map.querySelectorAll(".journey-details")) {
    details.addEventListener("pointerleave", () => delete details.dataset.previewDismissed);
  }
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    const hoveredDetails = map.querySelector(".journey-details:hover");
    if (hoveredDetails) hoveredDetails.dataset.previewDismissed = "";
  });
}
