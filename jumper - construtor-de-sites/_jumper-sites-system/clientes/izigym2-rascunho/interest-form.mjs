import { units } from './units.mjs';

function contactField(id, name, type, label, hint = '') {
  const describedBy = hint ? `${id}-hint ${id}-error` : `${id}-error`;
  return `<div class="field">
    <label for="${id}">${label}</label>
    <input id="${id}" name="${name}" type="${type}" required aria-describedby="${describedBy}">
    ${hint ? `<small id="${id}-hint" class="field-hint">${hint}</small>` : ''}
    <small id="${id}-error" class="field-error" hidden></small>
  </div>`;
}

export function renderLocalForm({ prefix, legend, notice, extraFields, kind = 'interesse' }) {
  return `<form class="local-form" method="dialog" autocomplete="off" novalidate data-local-form data-test-form="${kind}" aria-describedby="form-mode">
    <p id="form-mode">${notice}</p>
    <noscript><p>Ative o JavaScript para conferir o preenchimento.</p></noscript>
    <fieldset data-form-fields disabled>
      <legend class="sr-only">${legend}</legend>
      <div class="form-grid">
        ${contactField(prefix + '-name', 'nome', 'text', 'Nome')}
        ${contactField(prefix + '-phone', 'whatsapp', 'tel', 'WhatsApp', 'Inclua o DDD, como em (11) 90000-0000.')}
        ${contactField(prefix + '-email', 'email', 'email', 'E-mail')}
        ${extraFields}
        <div class="field field--confirmation">
          <input id="${prefix}-confirm" name="confirmacao_teste" type="checkbox" required aria-describedby="${prefix}-confirm-error">
          <div>
            <label for="${prefix}-confirm">Li as informações de privacidade.</label>
            <a class="text-link" href="./privacidade.html">Política de privacidade</a>
            <small id="${prefix}-confirm-error" class="field-error" hidden></small>
          </div>
        </div>
      </div>
      <button class="button button--primary" type="submit">Conferir preenchimento</button>
    </fieldset>
    <p class="form-result" data-form-result role="status"></p>
  </form>`;
}

export function renderInterestForm(programName) {
  return `<section class="section program-registration" id="inscricao" aria-labelledby="titulo-inscricao" tabindex="-1">
    <div class="shell surface-panel">
      <div class="section-head"><div><h2 id="titulo-inscricao">Interesse em ${programName}</h2></div></div>
      ${renderLocalForm({
        prefix: 'interest',
        legend: `Dados de interesse em ${programName}`,
        notice: 'Confira o preenchimento no navegador. Para inscrições e informações, acompanhe os canais oficiais da IZI.',
        extraFields: `<div class="field">
          <label for="interest-unit">Unidade de interesse</label>
          <select id="interest-unit" name="unidade" required aria-describedby="interest-unit-error">
            <option value="">Selecione uma unidade</option>
            ${units.map(unit => `<option value="${unit.slug}">${unit.name} · ${unit.city}</option>`).join('')}
            <option value="a-definir">Ainda não decidi</option>
          </select>
          <small id="interest-unit-error" class="field-error" hidden></small>
        </div>`,
      })}
    </div>
  </section>`;
}
