(() => {
  const backdrop = document.querySelector('.page-backdrop');
  const canvas = backdrop?.querySelector('canvas');
  const context = canvas?.getContext('2d');
  if (!context) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const palette = ['#2a9db0', '#e0636b', '#3730a0'];
  const nodes = Array.from({ length: 28 }, (_, index) => ({
    x: ((index * 0.618 + 0.14) % 1),
    y: ((index * 0.3823 + Math.sin(index * 3.19) * 0.23 + 1) % 1),
    phase: index * 1.94,
    color: palette[index % palette.length],
    radius: 1.7 + index % 3 * 0.45,
  }));
  const pointer = { x: 0, y: 0, strength: 0, active: false };
  let width;
  let height;
  let frame = 0;

  function draw(time) {
    context.clearRect(0, 0, width, height);
    pointer.strength += ((pointer.active ? 1 : 0) - pointer.strength) * 0.045;
    const points = nodes.map(node => {
      const drift = reduce.matches ? 0 : 12;
      const x = node.x * width + Math.sin(time * 0.00026 + node.phase) * drift;
      const y = node.y * height + Math.cos(time * 0.00021 + node.phase) * drift;
      const distance = Math.hypot(pointer.x - x, pointer.y - y);
      const pull = Math.max(0, 1 - distance / 220) * pointer.strength * 0.23;
      return { ...node, x: x + (pointer.x - x) * pull, y: y + (pointer.y - y) * pull };
    });

    const reach = Math.min(width, height) * 0.34;
    context.lineWidth = 0.8;
    context.strokeStyle = palette[2];
    points.forEach((point, index) => {
      for (let next = index + 1; next < points.length; next++) {
        const neighbor = points[next];
        const distance = Math.hypot(point.x - neighbor.x, point.y - neighbor.y);
        if (distance > reach) continue;
        context.globalAlpha = 0.19 * (1 - distance / reach);
        context.beginPath();
        context.moveTo(point.x, point.y);
        context.lineTo(neighbor.x, neighbor.y);
        context.stroke();
      }
    });

    context.setLineDash([3, 7]);
    context.globalAlpha = 0.15;
    context.strokeStyle = palette[0];
    const radius = Math.min(width, height) * 0.37;
    [5, 19].forEach(index => {
      const point = points[index];
      context.beginPath();
      context.arc(point.x, point.y, radius, index * 0.21, index * 0.21 + Math.PI * 1.25);
      context.stroke();
    });
    context.setLineDash([]);

    context.globalAlpha = 0.37;
    points.forEach(point => {
      context.fillStyle = point.color;
      context.beginPath();
      context.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  }

  function tick(time) {
    draw(time);
    frame = requestAnimationFrame(tick);
  }

  function syncMotion() {
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    if (reduce.matches) {
      pointer.strength = 0;
      pointer.active = false;
      draw(0);
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (reduce.matches) draw(0);
    shiftGradient();
  }

  function shiftGradient() {
    if (reduce.matches) return;
    const range = document.documentElement.scrollHeight - innerHeight;
    const progress = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
    const shift = Math.min(width, height) * 0.08;
    const scrollShift = (progress * 2 - 1) * shift;
    backdrop.style.setProperty('--backdrop-shift', scrollShift.toFixed(2) + 'px');
  }

  function track(event) {
    if (reduce.matches) return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.active = true;
  }

  function release() {
    pointer.active = false;
  }

  addEventListener('pointermove', track, { passive: true });
  addEventListener('pointerdown', track, { passive: true });
  addEventListener('pointerup', event => {
    if (event.pointerType !== 'mouse') release();
  }, { passive: true });
  addEventListener('pointercancel', release);
  addEventListener('pointerout', event => {
    if (!event.relatedTarget) release();
  });
  addEventListener('blur', release);
  addEventListener('resize', resize);
  addEventListener('scroll', shiftGradient, { passive: true });
  document.addEventListener('visibilitychange', syncMotion);
  reduce.addEventListener('change', () => {
    shiftGradient();
    syncMotion();
  });

  resize();
  syncMotion();
})();
