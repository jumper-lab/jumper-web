const cityFilters = Array.from(document.querySelectorAll('[data-city-filter]'));
const cards = Array.from(document.querySelectorAll('[data-unit-city]'));
const mapCards = document.querySelectorAll('[data-unit-map-city]');
const siteRoot = new URL(document.body.dataset.siteRoot || './', location.href);
const knownUnits = new Set((document.body.dataset.planUnits || '').split(' ').filter(Boolean));
const siteLinks = Array.from(document.querySelectorAll('a[href]')).flatMap(link => {
  const href = link.getAttribute('href');
  if (!href || href.startsWith('#')) return [];
  const destination = new URL(link.href);
  if (destination.protocol !== siteRoot.protocol || destination.origin !== siteRoot.origin ||
      !destination.pathname.startsWith(siteRoot.pathname) ||
      !/(?:\/|\.html)$/.test(destination.pathname)) return [];
  return [{ link, href, destination }];
});
let navigationUnit = '';
let navigationCity = '';

function urlValue(key) {
  return new URL(location.href).searchParams.get(key) || '';
}

function updateURL(key, value) {
  const url = new URL(location.href);
  if (value) url.searchParams.set(key, value);
  else url.searchParams.delete(key);
  try { history.replaceState(history.state, '', url); } catch { /* Selection still works from a local file. */ }
}

function refreshNavigationLinks() {
  for (const { link, href, destination } of siteLinks) {
    const url = new URL(destination);
    if (navigationUnit && !url.searchParams.has('unidade')) {
      url.searchParams.set('unidade', navigationUnit);
    }
    if (navigationCity && (!url.searchParams.has('cidade') || link.hasAttribute('data-city-return'))) {
      url.searchParams.set('cidade', navigationCity);
    }
    const next = url.href === destination.href ? href : url.href;
    if (link.getAttribute('href') !== next) link.setAttribute('href', next);
  }
}

function restoreNavigation() {
  const requestedUnit = urlValue('unidade');
  const pageUnit = document.body.dataset.unitPage;
  navigationUnit = knownUnits.has(requestedUnit) ? requestedUnit : knownUnits.has(pageUnit) ? pageUnit : '';
  const requestedCity = urlValue('cidade');
  navigationCity = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestedCity) ? requestedCity : '';
  if (cityFilters.length) {
    navigationCity = cityFilters.some(control => control.dataset.cityFilter === navigationCity)
      ? navigationCity : 'todas';
    filterUnits(navigationCity);
  }
  refreshNavigationLinks();
}

function filterUnits(city) {
  for (const control of cityFilters) {
    control.setAttribute('aria-pressed', String(control.dataset.cityFilter === city));
  }
  for (const card of cards) {
    card.hidden = city !== 'todas' && card.dataset.unitCity !== city;
  }
  for (const card of mapCards) {
    card.hidden = city !== 'todas' && card.dataset.unitMapCity !== city;
  }
  const status = document.querySelector('[data-unit-result]');
  if (status) {
    const count = cards.filter(card => !card.hidden).length;
    status.textContent = count === 1 ? '1 unidade encontrada' : `${count} unidades encontradas`;
  }
}

for (const control of cityFilters) {
  control.addEventListener('click', () => {
    navigationCity = control.dataset.cityFilter;
    filterUnits(navigationCity);
    updateURL('cidade', navigationCity === 'todas' ? '' : navigationCity);
    refreshNavigationLinks();
  });
}
restoreNavigation();
addEventListener('pageshow', restoreNavigation);
addEventListener('popstate', restoreNavigation);

for (const map of document.querySelectorAll('[data-unit-map]')) {
  const template = map.querySelector('template');
  map.addEventListener('toggle', () => {
    if (map.open && !map.querySelector('iframe')) {
      template.after(template.content.cloneNode(true));
    }
  });
}

for (const form of document.querySelectorAll('[data-local-form]')) {
  const fieldset = form.querySelector('[data-form-fields]');
  const fields = [...fieldset.querySelectorAll('[required]')];
  const result = form.querySelector('[data-form-result]');
  const brazilianPhone = /^(?:\+?55[\s.-]?)?(?:\([1-9]\d\)|[1-9]\d)[\s.-]?\d{4,5}[\s.-]?\d{4}$/;
  let simulateFailure = new URLSearchParams(location.search).get('simular') === 'falha';

  function validate(field) {
    const value = field.value.trim();
    let message = '';
    if (field.type === 'checkbox' && !field.checked) {
      message = 'Confirme a leitura das informações de privacidade.';
    } else if (!value) {
      message = field.tagName === 'SELECT' ? 'Selecione uma opção.' : 'Preencha este campo.';
    } else if (field.validity.typeMismatch) {
      message = 'Informe um e-mail válido.';
    } else if (field.type === 'tel' && !brazilianPhone.test(value)) {
      message = 'Informe um número brasileiro com DDD e 10 ou 11 dígitos.';
    }

    const error = field.closest('.field').querySelector('.field-error');
    error.hidden = !message;
    error.textContent = message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return message === '';
  }

  function showResult(state, message) {
    result.dataset.state = state;
    result.textContent = message;
  }

  fieldset.addEventListener('input', event => {
    if (event.target.hasAttribute('aria-invalid')) validate(event.target);
    if (result.dataset.state === 'success' ||
        (result.dataset.state === 'invalid' && !fieldset.querySelector('[aria-invalid="true"]'))) {
      showResult('', '');
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const invalid = fields.filter(field => !validate(field));
    if (invalid.length) {
      showResult('invalid', 'Confira os campos destacados.');
      invalid[0].focus();
      return;
    }
    if (simulateFailure) {
      simulateFailure = false;
      showResult('failure', form.dataset.failureMessage || 'Não foi possível concluir a conferência. Tente novamente.');
      return;
    }

    const unit = form.elements.namedItem('unidade')?.value;
    form.reset();
    showResult('success', form.dataset.successMessage || 'Preenchimento validado. Acompanhe a IZI pelos canais oficiais.');
    document.dispatchEvent(new CustomEvent('izi:test-event', {
      detail: {
        name: 'generate_lead',
        form: form.dataset.testForm,
        program: document.body.dataset.testProgram,
        unit,
      },
    }));
  });

  fieldset.disabled = false;
}

for (const switcher of document.querySelectorAll('[data-switch]')) {
  const controlGroup = switcher.querySelector('[data-choice-controls]');
  const controls = Array.from(controlGroup.querySelectorAll('[data-choice]'));
  const participants = Array.from(switcher.querySelectorAll('[data-choice-panel]'));
  if (!controls.length || controls.length !== participants.length) continue;

  controlGroup.setAttribute('role', 'tablist');
  const layered = switcher.hasAttribute('data-layered-switch');
  const allowHover = switcher.hasAttribute('data-hover-switch');
  let selectedId;
  let photoLayer = 0;
  let photoFade;
  let hoverTimer;

  if (layered) {
    const stacked = matchMedia('(max-width: 820px)');
    const updateOrientation = () => controlGroup.setAttribute('aria-orientation', stacked.matches ? 'horizontal' : 'vertical');
    stacked.addEventListener('change', updateOrientation);
    updateOrientation();
  }

  function selectChoice(id, { focus = false } = {}) {
    clearTimeout(hoverTimer);
    if (id === selectedId) {
      if (focus) controls.find(control => control.dataset.choice === id).focus();
      return;
    }
    selectedId = id;
    for (const control of controls) {
      const active = control.dataset.choice === id;
      control.setAttribute('aria-selected', String(active));
      control.tabIndex = active ? 0 : -1;
      if (active && focus) control.focus();
    }
    for (const panel of participants) {
      const inactive = panel.id !== id;
      if (layered) {
        panel.setAttribute('aria-hidden', String(inactive));
        panel.inert = inactive;
      } else {
        panel.hidden = inactive;
      }
    }
    if (layered) {
      const selected = participants.find(panel => panel.id === id);
      selected.style.zIndex = ++photoLayer;
      selected.setAttribute('data-choice-photo', '');

      function clearCoveredPhotos() {
        if (selectedId !== id) return;
        for (const panel of participants) {
          if (panel === selected) continue;
          panel.removeAttribute('data-choice-photo');
          panel.style.removeProperty('z-index');
        }
      }

      const fade = selected.querySelector('.experience-media').getAnimations()
        .find(animation => animation.transitionProperty === 'opacity');
      photoFade = fade;
      if (fade) fade.finished.then(clearCoveredPhotos, () => {});
      else clearCoveredPhotos();
    }
  }

  for (const control of controls) {
    const id = control.dataset.choice;
    const panel = participants.find(item => item.id === id);
    control.id = 'tab-' + id;
    control.setAttribute('role', 'tab');
    control.setAttribute('aria-controls', id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', control.id);
    control.addEventListener('click', event => {
      event.preventDefault();
      selectChoice(id);
    });
    if (allowHover) {
      control.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'mouse') return;
        const preview = () => {
          const focused = document.activeElement;
          if (control.matches(':hover') && !(switcher.contains(focused) && focused.matches(':focus-visible'))) selectChoice(id);
        };
        hoverTimer = setTimeout(() => {
          if (photoFade?.playState === 'running') photoFade.finished.then(preview, () => {});
          else preview();
        }, 70);
      });
      control.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    }
  }

  controlGroup.addEventListener('keydown', event => {
    const index = controls.indexOf(event.target);
    if (index < 0) return;
    const last = controls.length - 1;
    const vertical = controlGroup.getAttribute('aria-orientation') === 'vertical';
    let next;
    if (event.key === (vertical ? 'ArrowDown' : 'ArrowRight')) next = index === last ? 0 : index + 1;
    if (event.key === (vertical ? 'ArrowUp' : 'ArrowLeft')) next = index === 0 ? last : index - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    if (event.key === ' ') next = index;
    if (next === undefined) return;
    event.preventDefault();
    selectChoice(controls[next].dataset.choice, { focus: true });
  });

  const requestedChoice = controls.find(control => '#' + control.dataset.choice === location.hash);
  selectChoice((requestedChoice ?? controls[0]).dataset.choice);
  switcher.classList.add('is-enhanced');
}

const header = document.querySelector('.site-header');
if (header) {
  let scrolled = scrollY > 24;
  function paintHeader() {
    // Leave room for trackpad movement around the start of the fade.
    scrolled = scrollY > (scrolled ? 16 : 32);
    header.classList.toggle('has-scrolled', scrolled);
  }
  paintHeader();
  addEventListener('scroll', paintHeader, { passive: true });
}

const mobileMenu = header?.querySelector('.mobile-menu');
if (mobileMenu) {
  const toggle = mobileMenu.querySelector('summary');
  const closeMenu = () => { mobileMenu.open = false; };

  document.addEventListener('click', event => {
    if (mobileMenu.open && (!mobileMenu.contains(event.target) || event.target.closest('.mobile-nav a'))) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !mobileMenu.open || event.target.closest?.('dialog[open]')) return;
    event.preventDefault();
    closeMenu();
    toggle.focus();
  });
  mobileMenu.addEventListener('focusout', event => {
    if (mobileMenu.open && event.relatedTarget && !mobileMenu.contains(event.relatedTarget)) closeMenu();
  });
  matchMedia('(width < 1180px)').addEventListener('change', closeMenu);
  addEventListener('pageshow', closeMenu);
}

const mobileEnrollment = document.querySelector('.mobile-enrollment');
const enrollmentSections = document.querySelectorAll('[data-enrollment-section]');
if (mobileEnrollment && enrollmentSections.length && 'IntersectionObserver' in window) {
  const visibleSections = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visibleSections.add(target);
      else visibleSections.delete(target);
    }
    mobileEnrollment.inert = visibleSections.size > 0;
  }, { rootMargin: '0px 0px -64px 0px' });
  for (const section of enrollmentSections) observer.observe(section);
}

const floatingActions = document.querySelectorAll('.page-actions .button');
if (floatingActions.length) {
  const photoSurfaces = '.scene-hero, .inside-cover, .event-scene, .unit-slide-media, '
    + '.unit-photo-rail .unit-slide--photo, .experience-media, .tile-media, '
    + '.editorial-card-photo, .franchise-overview-photo, .unit-page-photo > img';
  let floatingFrame = 0;
  function updateFloatingBackgrounds() {
    floatingFrame = 0;
    const photoStates = Array.from(floatingActions, (button) => {
      const { x, y, width, height } = button.getBoundingClientRect();
      if (!width || !height) return false;
      const surface = document.elementsFromPoint(x + width / 2, y + height / 2)
        .find(element => !element.closest('.page-actions'));
      return !!surface?.closest(photoSurfaces);
    });
    floatingActions.forEach((button, index) => button.toggleAttribute('data-over-photo', photoStates[index]));
  }
  function scheduleFloatingBackgrounds() {
    if (!floatingFrame) floatingFrame = requestAnimationFrame(updateFloatingBackgrounds);
  }
  scheduleFloatingBackgrounds();
  addEventListener('scroll', scheduleFloatingBackgrounds, { passive: true });
  addEventListener('resize', scheduleFloatingBackgrounds, { passive: true });
  addEventListener('pageshow', scheduleFloatingBackgrounds);
}

const planUnit = document.getElementById('plan-unit');
if (planUnit) {
  const locations = document.querySelectorAll('#plan-results [data-plan-location]');
  const checkoutLinks = document.querySelectorAll('#plan-results .plan-card-action');
  const status = document.querySelector('[data-plan-status]');

  function showUnit(announce = false) {
    const unit = planUnit.selectedOptions[0];
    for (const label of locations) {
      label.textContent = unit.dataset.planLocation;
      label.hidden = false;
    }
    for (const link of checkoutLinks) link.dataset.interestUnit = unit.value;
    if (announce) status.textContent = 'Unidade selecionada: ' + unit.textContent + '.';
  }

  function restoreUnit() {
    const options = Array.from(planUnit.options);
    const unit = options.find(option => option.value === navigationUnit) ?? options.find(option => option.defaultSelected);
    planUnit.value = unit.value;
    showUnit();
  }

  planUnit.addEventListener('change', () => {
    navigationUnit = planUnit.value;
    updateURL('unidade', navigationUnit);
    refreshNavigationLinks();
    showUnit(true);
  });
  addEventListener('pageshow', restoreUnit);
  addEventListener('popstate', restoreUnit);
  restoreUnit();
  planUnit.closest('label').hidden = false;
}

for (const unitField of document.querySelectorAll('[data-local-form] select[name="unidade"]')) {
  if (!unitField.value && Array.from(unitField.options).some(option => option.value === navigationUnit)) {
    unitField.value = navigationUnit;
  }
}

const planGrids = document.querySelectorAll('.plan-card-grid');
if (planGrids.length) {
  const desktopPlans = matchMedia('(min-width: 881px)');
  function orderPlanCards() {
    const firstPlan = desktopPlans.matches ? '.plan-card--one' : '.plan-card--prime';
    for (const grid of planGrids) {
      const card = grid.querySelector(firstPlan);
      if (!card || card === grid.firstElementChild) continue;
      const focused = document.activeElement;
      grid.prepend(card);
      if (card.contains(focused)) focused.focus({ preventScroll: true });
    }
  }
  orderPlanCards();
  desktopPlans.addEventListener('change', orderPlanCards);
}

const footerMark = document.querySelector('.footer-mark');
if (footerMark) {
  const [symbol, word] = footerMark.children;
  let scale = 1;
  let availableWidth = 0;

  function fitFooterMark() {
    const bounds = footerMark.getBoundingClientRect();
    const imageBounds = symbol.getBoundingClientRect();
    const textBounds = word.getBoundingClientRect();
    const gap = textBounds.left - imageBounds.right;
    const sideBearing = parseFloat(getComputedStyle(word).marginInlineEnd) || 0;
    const occupied = imageBounds.width + textBounds.width + sideBearing;
    if (!(occupied > 0 && bounds.width > gap)) return;
    availableWidth = bounds.width;
    scale *= (availableWidth - gap) / occupied;
    footerMark.style.setProperty('--footer-mark-scale', scale);
  }

  fitFooterMark();
  document.fonts?.ready.then(fitFooterMark);
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => {
      if (footerMark.getBoundingClientRect().width !== availableWidth) fitFooterMark();
    }).observe(footerMark);
  } else {
    addEventListener('resize', fitFooterMark);
  }
}
