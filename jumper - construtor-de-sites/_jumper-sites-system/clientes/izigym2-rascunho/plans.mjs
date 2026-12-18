import { actionIcon } from './icons.mjs';
import { altoSlug, units } from './units.mjs';

const pacto = 'https://vendas.online.sistemapacto.com.br';
const alto = 'un=1&amp;k=6e2660773cc378e250e6a8731d6830e5';
const checkoutUnit = units.find(unit => unit.slug === altoSlug);
const checkoutLinks = {
  prime: `${pacto}/checkout?${alto}&amp;pl=2&amp;cupom=IZI2027`,
  one: `${pacto}/planos?${alto}`,
  go: 'https://wa.me/5511952137022?text=Ol%C3%A1%21%20Gostaria%20de%20saber%20mais%20sobre%20o%20plano%20IZI%20GO.',
};

export const plans = [
  {
    id: 'prime',
    name: 'PRIME',
    summary: 'Musculação e experiências em toda a rede.',
    price: '0,27',
    period: 'em dezembro de 2026',
    terms: 'R$ 217/mês a partir de janeiro de 2027.',
    offer: 'Oferta de dezembro',
    benefits: ['Acesso a qualquer unidade', 'Aulas IZI Cycle', 'Espaço IZI Relax', 'Até 5 convidados por mês'],
    commitment: 'Fidelidade de 12 meses.',
    action: 'Matricule-se no PRIME',
  },
  {
    id: 'one',
    name: 'ONE',
    summary: 'Seu treino na unidade onde você se matricula.',
    price: '187',
    period: 'por mês',
    terms: 'Sem permanência mínima.',
    benefits: ['Musculação', 'Área de cardio', 'Aulas coletivas'],
    action: 'Matricule-se no ONE',
  },
  {
    id: 'go',
    name: 'GO',
    summary: 'Consulte a equipe sobre o plano GO.',
    terms: 'Confirme o valor, os benefícios e a disponibilidade com a equipe.',
    action: 'Consultar IZI GO',
  },
];

export function planSelectionHref(unitSlug, section = 'lista-planos') {
  const query = unitSlug ? `?unidade=${encodeURIComponent(unitSlug)}` : '';
  return `./planos.html${query}#${section}`;
}

function renderPlanUnitField() {
  return `<label class="plan-unit-field" hidden>
    <span>Unidade de interesse</span>
    <span class="plan-select-wrap"><select id="plan-unit" aria-controls="plan-results">
      ${units.map(unit => `<option value="${unit.slug}" data-plan-location="${unit.name} · ${unit.state}"${unit.slug === altoSlug ? ' selected' : ''}>${unit.name} · ${unit.city}</option>`).join('')}
    </select></span>
  </label><noscript><a class="text-link" href="./unidades.html">Consultar outras unidades</a></noscript>`;
}

function priceBlock({ price, period, terms }) {
  const priceMarkup = price
    ? `<p class="plan-card-price"><span class="plan-currency">R$</span> <span class="plan-value">${price}</span> <span class="plan-period">${period}</span></p>`
    : '<p class="plan-card-consult">Sob consulta</p>';
  return `<div class="plan-card-rate">${priceMarkup}<p class="plan-terms">${terms}</p></div>`;
}

function renderPlanCards() {
  return `<div id="plan-results">
    <p class="plan-checkout-note">Os valores do ONE e do PRIME são iguais em todas as unidades. Os botões de matrícula e consulta levam a ${checkoutUnit.name}.</p>
    <p class="sr-only" data-plan-status role="status"></p>
    <div class="plan-card-grid">${plans.map(plan => `
    <article class="plan-card plan-card--${plan.id}" data-reveal${plan.id === 'prime' ? ' id="plano-izi-prime"' : ''} aria-label="IZI ${plan.name}">
      <header class="plan-card-top">
        <div>
          <h3><span>IZI</span> ${plan.name}</h3>
          ${plan.offer ? `<p class="plan-offer">${plan.offer}</p>` : ''}
        </div>
      </header>
      <p class="plan-card-summary">${plan.summary}</p>
      <p class="plan-location" data-plan-location hidden></p>
      ${priceBlock(plan)}
      ${plan.benefits ? `<ul class="plan-benefits">${plan.benefits.map(item => `<li>${item}</li>`).join('')}</ul>` : ''}
      ${plan.commitment ? `<p class="plan-commitment">${plan.commitment}</p>` : ''}
      <a class="button ${plan.offer ? 'button--light' : 'button--outline'} plan-card-action" href="${checkoutLinks[plan.id]}"
        data-test-event="${plan.id === 'go' ? 'click_whatsapp' : 'begin_checkout'}" data-plan="${plan.id}" data-unit="${checkoutUnit.slug}">
        <span class="plan-action-label">${plan.action}${actionIcon(plan.id === 'go' ? 'conversation' : 'membership')}</span>
        <span class="plan-action-destination">${checkoutUnit.name}</span>
      </a>
    </article>`).join('')}</div>
  </div>`;
}

export function renderPlanStudio({ id, heading, title, compareHref }) {
  return `<section class="section plan-studio" id="${id}" data-scroll-scene="plan" data-enrollment-section aria-labelledby="${heading}" tabindex="-1">
    <div class="shell surface-panel">
      <div class="plan-studio-title" data-reveal>
        <div><p class="eyebrow">Planos IZI</p><h2 id="${heading}">${title}</h2></div>
        ${renderPlanUnitField()}
      </div>
      ${renderPlanCards()}
      <div class="plan-foot">
        <p class="plan-note">Oferta do PRIME válida até 30/12/2026. <a href="./regulamentos.html">Informações da oferta</a></p>
        <a class="text-link" href="${compareHref}" data-plan-link>Comparar os três planos ${actionIcon('comparison')}</a>
      </div>
    </div>
  </section>`;
}
