const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const positionTolerance = 2;

function initHeroSlideshow(track) {
  const hero = track.closest('.scene-hero');
  const toggle = hero.querySelector('[data-hero-toggle]');
  const opening = track.querySelector('[data-hero-current]');
  const slides = [{ picture: opening }, ...Array.from(track.querySelectorAll('template'), template => ({ template }))];
  let current = opening;
  let previous;
  let cursor = 0;
  let timer;
  let loading = false;
  let ready = false;
  let inView = !('IntersectionObserver' in window);
  let paused = false;

  function canPlay() {
    return ready && inView && !paused && !document.hidden && !reducedMotion.matches;
  }

  function clearCrossfade() {
    current.removeAttribute('data-hero-enter');
    previous?.removeAttribute('data-hero-previous');
    previous = undefined;
  }

  function syncPlayback() {
    toggle.hidden = !ready || reducedMotion.matches;
    const playing = canPlay();
    hero.toggleAttribute('data-hero-playing', playing);
    if (playing && !timer && !loading) timer = setTimeout(advance, 6500);
    if (!playing && timer) {
      clearTimeout(timer);
      timer = undefined;
    }
  }

  async function advance() {
    timer = undefined;
    loading = true;
    const next = (cursor + 1) % slides.length;
    const slide = slides[next];
    if (!slide.picture) {
      slide.picture = slide.template.content.firstElementChild.cloneNode(true);
      track.append(slide.picture);
      slide.decoded = slide.picture.querySelector('img').decode().then(() => true, () => false);
    }
    const decoded = await slide.decoded;
    if (!decoded || canPlay()) cursor = next;
    if (decoded && canPlay() && slide.picture !== current) {
      clearCrossfade();
      previous = current;
      previous.setAttribute('data-hero-previous', '');
      previous.removeAttribute('data-hero-current');
      current = slide.picture;
      current.setAttribute('data-hero-enter', '');
      current.setAttribute('data-hero-current', '');
    }
    loading = false;
    syncPlayback();
  }

  track.addEventListener('animationend', event => {
    if (event.target === current && event.animationName === 'scene-crossfade') clearCrossfade();
  });
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.title = paused ? 'Retomar slideshow' : 'Pausar slideshow';
    syncPlayback();
  });
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) clearCrossfade();
    syncPlayback();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    }).observe(hero);
  }
  slides[0].decoded = opening.querySelector('img').decode().then(() => true, () => false);
  slides[0].decoded.then(() => {
    ready = true;
    hero.setAttribute('data-hero-ready', '');
    syncPlayback();
  });
}

const homeSlideshow = document.querySelector('[data-hero-slides]');
if (homeSlideshow) initHeroSlideshow(homeSlideshow);

function scrollLength(value, containerWidth) {
  const number = Number.parseFloat(value);
  if (!Number.isFinite(number)) return 0;
  return value.endsWith('%') ? (number / 100) * containerWidth : number;
}

function snapPositions(track) {
  const max = Math.max(0, track.scrollWidth - track.clientWidth);
  if (max <= positionTolerance) return [0];

  const trackStart = track.getBoundingClientRect().left + track.clientLeft;
  const padding = scrollLength(getComputedStyle(track).scrollPaddingInlineStart, track.clientWidth);
  const positions = Array.from(track.children)
    .filter(slide => !slide.hidden && slide.getClientRects().length)
    .map(slide => {
      const start = slide.getBoundingClientRect().left - trackStart + track.scrollLeft;
      const margin = scrollLength(getComputedStyle(slide).scrollMarginInlineStart, track.clientWidth);
      return Math.max(0, Math.min(max, start - padding - margin));
    });

  return [0, ...positions, max]
    .sort((a, b) => a - b)
    .filter((position, index, sorted) => index === 0 || position - sorted[index - 1] > positionTolerance);
}

function createRailLoop(rail, track) {
  if (!rail.hasAttribute('data-rail-loop') || track.children.length < 2) return null;
  const slides = [...track.children];
  const size = slides.length;

  const toggle = rail.querySelector('[data-rail-toggle]');
  slides.forEach((slide, index) => { slide.dataset.railIndex = index; });
  function copyLap() {
    return slides.map(slide => {
      const copy = slide.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      copy.tabIndex = -1;
      return copy;
    });
  }
  // Keep one lap behind and two ahead so the viewport stays filled at the seam.
  track.prepend(...copyLap());
  track.append(...copyLap(), ...copyLap());
  rail.setAttribute('data-rail-loop-active', '');

  let origin = 0;
  let period = 0;
  let paused = false;
  let inView = false;
  let pressed = false;
  let resumeAt = 0;
  let frame = 0;
  let lastTime = 0;
  let paintedLeft = null;
  let preciseLeft = 0;

  function wrap(left) {
    return origin + ((left - origin) % period + period) % period;
  }

  function hold() {
    resumeAt = performance.now() + 1700;
  }

  function animate(time) {
    frame = requestAnimationFrame(animate);
    if (!period || pressed || time < resumeAt || track.matches(':hover, :focus-within')) {
      lastTime = 0;
      return;
    }
    const left = track.scrollLeft;
    if (left !== paintedLeft) preciseLeft = left;
    if (lastTime) {
      preciseLeft = wrap(preciseLeft + Math.min(time - lastTime, 48) * 0.034);
      track.scrollLeft = preciseLeft;
      paintedLeft = track.scrollLeft;
    }
    lastTime = time;
  }

  function syncPlayback() {
    toggle.hidden = reducedMotion.matches;
    const playing = inView && !paused && !document.hidden && !reducedMotion.matches;
    if (playing && !frame) frame = requestAnimationFrame(animate);
    if (!playing && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
    }
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.title = paused ? 'Retomar carrossel' : 'Pausar carrossel';
    syncPlayback();
  });

  track.addEventListener('pointerdown', event => {
    pressed = true;
    hold();
    if (event.pointerType === 'mouse' && event.target.closest('[aria-hidden="true"]')) event.preventDefault();
  });
  function release() {
    if (!pressed) return;
    pressed = false;
    hold();
  }
  window.addEventListener('pointerup', release, { passive: true });
  window.addEventListener('pointercancel', release, { passive: true });
  window.addEventListener('blur', release);
  track.addEventListener('wheel', hold, { passive: true });
  track.addEventListener('scroll', () => {
    if (track.scrollLeft !== paintedLeft) hold();
  }, { passive: true });
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', syncPlayback);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    }).observe(track);
  } else {
    inView = true;
    syncPlayback();
  }

  return {
    size,
    hold,
    measure(positions) {
      const nextOrigin = positions[size];
      const nextPeriod = positions[size * 2] - nextOrigin;
      if (!nextPeriod || (nextOrigin === origin && nextPeriod === period)) return;
      const progress = period ? (wrap(track.scrollLeft) - origin) / period : 0;
      origin = nextOrigin;
      period = nextPeriod;
      preciseLeft = origin + progress * period;
      track.scrollLeft = preciseLeft;
      paintedLeft = track.scrollLeft;
    },
    settle() {
      const left = track.scrollLeft;
      if (!period || pressed || left === paintedLeft) return;
      if (left < Math.round(origin) || left >= Math.round(origin + period)) {
        preciseLeft = wrap(left);
        track.scrollLeft = preciseLeft;
        paintedLeft = track.scrollLeft;
      }
    },
  };
}

function initRail(rail) {
  const track = rail.querySelector('[data-rail-track]');
  if (!track) return;

  const previous = rail.querySelector('[data-rail-prev]');
  const next = rail.querySelector('[data-rail-next]');
  const count = rail.querySelector('[data-rail-count]');
  const loop = createRailLoop(rail, track);
  const format = value => String(value).padStart(2, '0');

  let positions = [0];
  let target = null;
  let frame = 0;

  function currentIndex() {
    const offset = track.scrollLeft;
    const nearest = positions.findIndex((position, index) => {
      const following = positions[index + 1];
      return following === undefined || offset < (position + following) / 2;
    });
    return Math.max(0, nearest);
  }

  function update() {
    frame = 0;
    if (target !== null && Math.abs(track.scrollLeft - target) <= positionTolerance) target = null;

    const current = currentIndex();
    previous?.setAttribute('aria-disabled', String(!loop && current === 0));
    next?.setAttribute('aria-disabled', String(!loop && current === positions.length - 1));
    if (count) {
      const total = loop?.size ?? positions.length;
      const value = `${format(current % total + 1)} / ${format(total)}`;
      if (count.textContent !== value) count.textContent = value;
    }
  }

  function measure() {
    target = null;
    positions = snapPositions(track);
    loop?.measure(positions);
    rail.toggleAttribute('data-rail-scrollable', positions.length > 1);
    if (!track.hasAttribute('tabindex')) track.tabIndex = 0;
    update();
  }

  function move(key) {
    const index = target === null ? currentIndex() : positions.indexOf(target);
    const first = loop?.size ?? 0;
    const last = loop ? first + loop.size - 1 : positions.length - 1;
    const destination = key === 'first' ? first : key === 'last' ? last : index + key;
    if (destination < 0 || destination >= positions.length) return;

    loop?.hold();
    target = positions[destination];
    track.scrollTo({ left: target, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  previous?.addEventListener('click', () => move(-1));
  next?.addEventListener('click', () => move(1));

  track.addEventListener('keydown', event => {
    if (event.target !== track || positions.length <= 1 || event.altKey || event.ctrlKey || event.metaKey) return;
    const keys = { ArrowLeft: -1, ArrowRight: 1, Home: 'first', End: 'last' };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    move(keys[event.key]);
  });

  track.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(update);
  }, { passive: true });

  let mouseDrag = null;
  let ignoreClick = false;
  const resetTarget = () => { target = null; };

  track.addEventListener('pointerdown', event => {
    resetTarget();
    ignoreClick = false;
    if (event.pointerType !== 'mouse' || event.button !== 0 || positions.length < 2 || event.target.closest('button')) return;
    mouseDrag = { id: event.pointerId, startX: event.clientX, startScroll: track.scrollLeft, moving: false };
  }, { passive: true });

  track.addEventListener('pointermove', event => {
    if (!mouseDrag || mouseDrag.id !== event.pointerId) return;
    const distance = mouseDrag.startX - event.clientX;
    if (!mouseDrag.moving && Math.abs(distance) < 8) return;
    if (!mouseDrag.moving) {
      mouseDrag.moving = true;
      track.setPointerCapture(event.pointerId);
      track.setAttribute('data-rail-dragging', '');
    }
    event.preventDefault();
    track.scrollLeft = mouseDrag.startScroll + distance;
  });

  function finishMouseDrag(event) {
    if (mouseDrag?.id !== event.pointerId) return;
    const moving = mouseDrag.moving;
    mouseDrag = null;
    if (!moving) return;
    const destination = positions[currentIndex()];
    ignoreClick = true;
    track.removeAttribute('data-rail-dragging');
    track.scrollTo({ left: destination, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  track.addEventListener('pointerup', finishMouseDrag);
  track.addEventListener('pointercancel', finishMouseDrag);
  track.addEventListener('pointerleave', event => { if (!mouseDrag?.moving) finishMouseDrag(event); });
  track.addEventListener('dragstart', event => { if (mouseDrag) event.preventDefault(); });
  track.addEventListener('click', event => {
    if (!ignoreClick || event.detail === 0) return;
    ignoreClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  track.addEventListener('wheel', resetTarget, { passive: true });
  track.addEventListener('scrollend', () => {
    resetTarget();
    loop?.settle();
  });

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    for (const slide of track.children) observer.observe(slide);
  } else {
    window.addEventListener('resize', measure, { passive: true });
  }
  measure();
}

for (const rail of document.querySelectorAll('[data-rail]')) initRail(rail);

function fragmentElement() {
  try {
    return document.getElementById(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return null;
  }
}

const initialFragment = fragmentElement();
if (initialFragment && initialFragment.id !== 'topo' && initialFragment.id !== 'conteudo') {
  document.documentElement.classList.add('motion-fragment-entry');
}

if ('IntersectionObserver' in window) {
  // Give distinct surfaces an entrance, leaving the layout and native scrollers in place.
  const profiles = [
    ['rail', '.network-track'],
    ['switch', '.performance-switch'],
    ['event-image', '.event-scene > img'],
    ['from-start', '.expansion-copy, .franchise-overview-copy, .franchise-investment, .editorial-prose'],
    ['from-end', '.franchise-scenarios, .franchise-interest-fields, .editorial-aside'],
    ['image', '.franchise-overview-photo, .editorial-split > figure, .unit-tour-video'],
    ['cards', '.plan-card, .unit-directory-grid > .tile, .editorial-card, .franchise-support-grid > *, .unit-overview > div'],
    ['top', '.event-copy, .home-close-inner'],
    ['heading', '.section-head, .performance-head, .plan-studio-title, .franchise-support-copy, .franchise-interest-copy'],
    ['line', '.faq > details'],
    ['rise', '[data-reveal], .program-registration .local-form, .comparison-wrap'],
  ];
  const profileSelector = profiles.map(([, selector]) => selector).join(', ');
  const candidates = [];
  for (const element of document.querySelectorAll(profileSelector)) {
    if (element.closest('.inside-cover, .scene-hero, [aria-hidden="true"], .sr-only')) continue;
    if (element.parentElement?.closest(profileSelector)) continue;
    const [profile] = profiles.find(([, selector]) => element.matches(selector));
    element.dataset.motionProfile = profile;
    candidates.push(element);
  }

  let observer;
  const visited = new WeakSet();
  function reveal(element, animate) {
    if (visited.has(element)) return;
    visited.add(element);
    observer?.unobserve(element);
    if (animate) {
      element.classList.add('motion-arrived');
      // Clear the entrance before subsequent tab changes or same-page navigation.
      setTimeout(() => element.classList.remove('motion-arrived'), 840);
    }
  }

  function inFragmentSection(element, fragment) {
    if (!fragment) return false;
    const section = fragment.closest('main section');
    return element.contains(fragment) || fragment.contains(element) ||
      Boolean(section && section.contains(element));
  }

  function preserveFragment() {
    const fragment = fragmentElement();
    if (!fragment || fragment.id === 'topo' || fragment.id === 'conteudo') return;
    for (const element of candidates) {
      if (inFragmentSection(element, fragment)) {
        reveal(element, false);
        element.classList.remove('motion-arrived');
      }
    }
  }

  function configureEntryMotion() {
    observer?.disconnect();
    if (reducedMotion.matches) {
      for (const element of candidates) element.classList.remove('motion-arrived');
      return;
    }

    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target;
        const reachedFromAbove = entry.boundingClientRect.top >= 0;
        reveal(element, reachedFromAbove && !reducedMotion.matches && !element.contains(document.activeElement));
      }
    }, { threshold: 0, rootMargin: '0px 0px 4%' });
    preserveFragment();
    const bottom = window.innerHeight;
    for (const element of candidates) {
      if (visited.has(element)) continue;
      const bounds = element.getBoundingClientRect();
      if (bounds.top < bottom - 4) {
        // Direct links, restored positions and immediately visible content start ready.
        reveal(element, false);
      } else {
        observer.observe(element);
      }
    }
  }

  configureEntryMotion();
  reducedMotion.addEventListener('change', configureEntryMotion);
  addEventListener('hashchange', preserveFragment);
  document.addEventListener('focusin', event => {
    const element = event.target.closest('[data-motion-profile]');
    if (!element) return;
    reveal(element, false);
    element.classList.remove('motion-arrived');
  });
}
