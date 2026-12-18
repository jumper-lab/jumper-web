(() => {
  const banner = document.querySelector('[data-cookie-banner]');
  const dialog = document.querySelector('[data-cookie-dialog]');
  if (!banner || !dialog) return;

  const consentKey = 'izi:consent:v1';
  const eventsKey = 'izi:test:events:v1';
  const attributionKey = 'izi:test:attribution:v1';
  const testTransaction = 'izi-teste-001';
  const eventLimit = 50;
  const linkEvents = new Set(['begin_checkout', 'click_whatsapp', 'click_directions']);
  const unitSlugs = new Set(banner.dataset.measurementUnits.split(' '));
  const programSlugs = new Set(banner.dataset.measurementProgrammes.split(' '));
  const plans = new Set(['one', 'prime', 'go']);
  const forms = new Set(['franquia', 'interesse']);
  const campaign = { utm_source: 'qa-izi', utm_medium: 'teste-local', utm_campaign: 'matricula-demo' };
  const matchesCampaign = get => Object.entries(campaign).every(([key, value]) => get(key) === value);
  const channels = { analytics: 'GA4', marketing: 'Meta' };
  const hasConsent = value => Boolean(value?.analytics || value?.marketing);

  const panel = document.querySelector('[data-test-debug]');
  const log = panel?.querySelector('[data-test-log]');
  const logStatus = panel?.querySelector('[data-test-log-status]');
  const testConsent = panel?.querySelector('[data-test-consent]');
  const returnStatus = panel?.querySelector('[data-test-return-status]');
  const analytics = dialog.querySelector('[data-cookie-analytics]');
  const marketing = dialog.querySelector('[data-cookie-marketing]');
  let lastFocusOutsideBanner = null;
  let dialogOpener = null;
  let choice = null;
  let dismissed = false;
  let events = [];
  let attributed = false;

  function readStorage(area, key) {
    try { return window[area].getItem(key); } catch { return null; }
  }

  function writeStorage(area, key, value) {
    try {
      if (value === null) window[area].removeItem(key);
      else window[area].setItem(key, value);
    } catch { /* The interface keeps working for this page when storage is unavailable. */ }
  }

  function parseJSON(value) {
    try { return JSON.parse(value); } catch { return null; }
  }

  function storedChoice() {
    const saved = parseJSON(readStorage('localStorage', consentKey));
    if (typeof saved?.analytics !== 'boolean' || typeof saved?.marketing !== 'boolean') return null;
    return { analytics: saved.analytics, marketing: saved.marketing };
  }

  function safeEvent(detail) {
    const name = detail?.name;
    const entry = { name };
    if (linkEvents.has(name)) {
      if (unitSlugs.has(detail.unit)) entry.unit = detail.unit;
      if (unitSlugs.has(detail.interest_unit)) entry.interest_unit = detail.interest_unit;
      if (name !== 'click_directions' && plans.has(detail.plan)) entry.plan = detail.plan;
    } else if (name === 'generate_lead' && forms.has(detail.form)) {
      entry.form = detail.form;
      if (detail.form === 'interesse') {
        if (unitSlugs.has(detail.unit) || detail.unit === 'a-definir') entry.unit = detail.unit;
        if (programSlugs.has(detail.program)) entry.program = detail.program;
      }
    } else if (name === 'purchase' && detail.transaction_id === testTransaction) {
      entry.transaction_id = testTransaction;
    } else {
      return null;
    }
    if (Array.isArray(detail.destinations)) {
      entry.destinations = Object.values(channels).filter(channel => detail.destinations.includes(channel));
    }
    if (matchesCampaign(key => detail[key])) Object.assign(entry, campaign);
    return entry;
  }

  function renderPanel() {
    if (!panel) return;
    testConsent.textContent = `GA4 ${choice?.analytics ? 'permitido' : 'desativado'}. Meta ${choice?.marketing ? 'permitido' : 'desativado'}.`;
    logStatus.textContent = events.length === 0 ? 'Nenhum evento registrado.'
      : `${events.length} ${events.length === 1 ? 'evento registrado' : 'eventos registrados'}.`;
    const items = events.map(({ name, ...details }) => {
      const row = document.createElement('li');
      const label = document.createElement('strong');
      const fields = document.createElement('code');
      label.textContent = name;
      fields.textContent = Object.entries(details).map(([key, value]) => `${key}=${Array.isArray(value) ? value.join(', ') : value}`).join(' · ');
      row.append(label, fields);
      return row;
    });
    log.replaceChildren(...items);
  }

  function applyChoice(next) {
    const wasActive = hasConsent(choice);
    choice = next;
    if (!hasConsent(choice)) {
      events = [];
      attributed = false;
      writeStorage('sessionStorage', eventsKey, null);
      writeStorage('sessionStorage', attributionKey, null);
    } else if (!wasActive) {
      const saved = parseJSON(readStorage('sessionStorage', eventsKey));
      events = Array.isArray(saved) ? saved.slice(-eventLimit).map(safeEvent).filter(Boolean) : [];
      const query = new URLSearchParams(location.search);
      attributed = matchesCampaign(key => query.get(key))
        || readStorage('sessionStorage', attributionKey) === campaign.utm_campaign;
      if (attributed) writeStorage('sessionStorage', attributionKey, campaign.utm_campaign);
    }
    banner.hidden = Boolean(choice) || dismissed;
    renderPanel();
  }

  function saveChoice(next) {
    writeStorage('localStorage', consentKey, JSON.stringify(next));
    applyChoice(next);
  }

  function record(detail) {
    if (!hasConsent(choice)) return false;
    const entry = safeEvent(detail);
    if (!entry) return false;
    if (entry.name === 'purchase' && events.some(event => event.transaction_id === entry.transaction_id)) return false;
    entry.destinations = Object.entries(channels).filter(([category]) => choice[category]).map(([, name]) => name);
    if (attributed) Object.assign(entry, campaign);
    events.push(entry);
    if (events.length > eventLimit) events.splice(events.findIndex(event => event.name !== 'purchase'), 1);
    writeStorage('sessionStorage', eventsKey, JSON.stringify(events));
    renderPanel();
    return true;
  }

  function recordLink(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target instanceof Element ? event.target.closest('[data-test-event]') : null;
    if (!link || !linkEvents.has(link.dataset.testEvent)) return;
    record({ name: link.dataset.testEvent, unit: link.dataset.unit,
      interest_unit: link.dataset.interestUnit, plan: link.dataset.plan });
  }

  function restoreBannerFocus() {
    const target = lastFocusOutsideBanner?.getClientRects().length
      ? lastFocusOutsideBanner
      : document.getElementById('conteudo');
    target?.focus({ preventScroll: true });
  }

  banner.addEventListener('focusin', event => {
    const previous = event.relatedTarget;
    if (previous instanceof HTMLElement && previous !== document.body &&
        !banner.contains(previous) && !dialog.contains(previous)) {
      lastFocusOutsideBanner = previous;
    }
  });

  document.addEventListener('focusin', event => {
    const target = event.target;
    if (banner.hidden || dialog.open || banner.contains(target) ||
        !target.matches(':focus-visible') || !target.closest('main, .site-footer')) return;
    const focusRect = target.getBoundingClientRect();
    const bannerRect = banner.getBoundingClientRect();
    if (focusRect.top >= bannerRect.bottom || focusRect.bottom <= bannerRect.top ||
        focusRect.right <= bannerRect.left || focusRect.left >= bannerRect.right) return;
    window.scrollBy({ top: focusRect.bottom - bannerRect.top + 10, behavior: 'instant' });
  });

  function chooseFromBanner(event, next) {
    saveChoice(next);
    if (event.detail === 0) restoreBannerFocus();
  }

  banner.querySelector('[data-cookie-accept]').addEventListener('click', event => {
    chooseFromBanner(event, { analytics: true, marketing: true });
  });
  banner.querySelector('[data-cookie-reject]').addEventListener('click', event => {
    chooseFromBanner(event, { analytics: false, marketing: false });
  });
  banner.querySelector('[data-cookie-dismiss]').addEventListener('click', event => {
    dismissed = true;
    banner.hidden = true;
    if (event.detail === 0) restoreBannerFocus();
  });
  for (const button of document.querySelectorAll('[data-cookie-open]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      dialogOpener = button;
      analytics.checked = choice?.analytics === true;
      marketing.checked = choice?.marketing === true;
      dialog.showModal();
    });
  }
  dialog.querySelector('[data-cookie-save]').addEventListener('click', () => {
    saveChoice({ analytics: analytics.checked, marketing: marketing.checked });
    dialog.close();
    if (dialogOpener && banner.contains(dialogOpener) && banner.hidden) restoreBannerFocus();
    dialogOpener = null;
  });

  document.addEventListener('click', recordLink);
  document.addEventListener('auxclick', recordLink);
  document.addEventListener('izi:test-event', event => {
    if (event.detail?.name === 'generate_lead') record(event.detail);
  });
  addEventListener('storage', event => {
    if (event.key === consentKey || event.key === null) applyChoice(storedChoice());
  });
  applyChoice(storedChoice());

  if (panel) {
    panel.querySelector('[data-test-controls]').hidden = false;
    const query = new URLSearchParams(location.search);
    if (query.get('transaction_id') !== testTransaction) return;
    if (query.get('retorno') === 'pendente') returnStatus.textContent = 'Retorno de teste pendente. A matrícula ainda não foi confirmada.';
    if (query.get('retorno') === 'pago' && hasConsent(choice)) {
      const recorded = record({ name: 'purchase', transaction_id: testTransaction });
      returnStatus.textContent = recorded ? 'Matrícula de teste confirmada.' : 'Este retorno já foi registrado nesta sessão.';
    }
  }
})();
