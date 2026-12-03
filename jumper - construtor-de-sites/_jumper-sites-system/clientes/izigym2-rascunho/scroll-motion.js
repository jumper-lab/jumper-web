(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const dampingMs = 95;
  const settleDistance = .001;
  const clamp = value => Math.max(0, Math.min(value, 1));
  const sectionPassage = (top, height, viewport) => (viewport - top) / (viewport + height);
  const progress = {
    hero: (top, height) => -top / Math.max(height, 1),
    rail: (top, _height, viewport) => (viewport * .94 - top) / (viewport * .4),
    plan: (top, _height, viewport) => (viewport * .94 - top) / (viewport * .42),
    event: sectionPassage,
    expansion: sectionPassage,
    footer: (top, height, viewport) => (viewport - top) / Math.max(height, 1),
  };

  const scenes = [...document.querySelectorAll('[data-scroll-scene]')]
    .filter(element => Object.hasOwn(progress, element.dataset.scrollScene))
    .map(element => ({
      element,
      calculate: progress[element.dataset.scrollScene],
      top: 0,
      height: 0,
      target: 0,
      value: 0,
      written: null,
    }));

  if (scenes.length === 0) return;

  let frame = 0;
  let lastTime = null;
  let dirty = false;
  let geometryDirty = true;
  let active = false;
  const geometryObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(invalidateGeometry) : null;

  function measure() {
    const viewport = Math.max(1, window.innerHeight);
    const offset = window.scrollY;
    // Scene boxes remain in place during scrolling. Refresh only when layout can change.
    if (geometryDirty || !geometryObserver) {
      for (const scene of scenes) {
        const rect = scene.element.getBoundingClientRect();
        scene.top = rect.top + offset;
        scene.height = rect.height;
      }
      geometryDirty = false;
    }
    for (const scene of scenes) {
      scene.target = clamp(scene.calculate(scene.top - offset, scene.height, viewport));
    }
    dirty = false;
  }

  function write(scene) {
    const value = scene.value.toFixed(4);
    if (scene.written === value) return;
    scene.element.style.setProperty('--scene-progress', value);
    scene.written = value;
  }

  function update(time) {
    frame = 0;
    if (!active) return;
    if (dirty) measure();

    const elapsed = lastTime === null ? 1000 / 60 : Math.max(0, time - lastTime);
    const portion = 1 - Math.exp(-elapsed / dampingMs);
    let moving = false;

    for (const scene of scenes) {
      const next = scene.value + (scene.target - scene.value) * portion;
      const settled = Math.abs(scene.target - next) <= settleDistance;
      scene.value = settled ? scene.target : next;
      moving ||= !settled;
      write(scene);
    }

    lastTime = moving ? time : null;
    if (moving) frame = requestAnimationFrame(update);
  }

  function scheduleMeasurement() {
    if (!active) return;
    dirty = true;
    if (!frame) frame = requestAnimationFrame(update);
  }

  function invalidateGeometry() {
    geometryDirty = true;
    scheduleMeasurement();
  }

  function configure() {
    if (reduced.matches) {
      active = false;
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = null;
      dirty = false;
      root.classList.remove('has-scroll-motion');
      for (const scene of scenes) {
        scene.element.style.removeProperty('--scene-progress');
        scene.written = null;
      }
      removeEventListener('scroll', scheduleMeasurement);
      removeEventListener('resize', invalidateGeometry);
      geometryObserver?.disconnect();
      return;
    }

    active = true;
    geometryDirty = true;
    measure();
    for (const scene of scenes) {
      scene.value = scene.target;
      write(scene);
    }
    root.classList.add('has-scroll-motion');
    addEventListener('scroll', scheduleMeasurement, { passive: true });
    addEventListener('resize', invalidateGeometry, { passive: true });
    geometryObserver?.observe(document.body);
    for (const scene of scenes) geometryObserver?.observe(scene.element);
  }

  configure();
  reduced.addEventListener('change', configure);
  addEventListener('pageshow', invalidateGeometry);
})();
