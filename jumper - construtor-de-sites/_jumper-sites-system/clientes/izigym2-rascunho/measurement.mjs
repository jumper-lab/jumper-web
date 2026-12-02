import { altoSlug, units } from './units.mjs';
import { renderInsideHero } from './inside-hero.mjs';

const programmeSlugs = 'longevidade glp-1 izi-move izi-run protocolo-longevidade protocolo-glp-1 evento-izi-move evento-izi-run';
const paidReturn = 'retorno=pago&transaction_id=izi-teste-001';
const pendingReturn = 'retorno=pendente&transaction_id=izi-teste-001';
const testCampaign = 'utm_source=qa-izi&utm_medium=teste-local&utm_campaign=matricula-demo';

export function renderCookieConsent() {
  return `<aside class="cookie-banner" data-cookie-banner hidden
    data-measurement-units="${units.map(unit => unit.slug).join(' ')}" data-measurement-programmes="${programmeSlugs}"
    aria-labelledby="cookie-banner-title">
    <h2 id="cookie-banner-title">Preferências de cookies</h2>
    <p>Usamos armazenamento local para lembrar sua escolha. Você pode gerenciar as preferências de medição e marketing a qualquer momento. <a href="./privacidade.html">Política de privacidade</a>.</p>
    <div class="cookie-actions">
      <button type="button" class="button button--outline" data-cookie-reject>Recusar opcionais</button>
      <button type="button" class="button button--outline" data-cookie-accept>Aceitar opcionais</button>
    </div>
    <div class="cookie-secondary-actions">
      <button type="button" class="cookie-text-button" data-cookie-open>Personalizar</button>
      <button type="button" class="cookie-text-button" data-cookie-dismiss>Agora não</button>
    </div>
  </aside>
  <dialog class="cookie-dialog" data-cookie-dialog aria-labelledby="cookie-dialog-title">
    <form method="dialog">
      <h2 id="cookie-dialog-title" tabindex="-1" autofocus>Preferências de cookies</h2>
      <p>Você pode alterar sua escolha aqui a qualquer momento.</p>
      <p class="cookie-essential"><strong>Essenciais</strong><br>Guardam sua escolha de privacidade neste navegador e ficam sempre ativos.</p>
      <label class="cookie-option">
        <input type="checkbox" data-cookie-analytics>
        <span><strong>Medição</strong><small>Permite registrar interações de navegação nesta aba.</small></span>
      </label>
      <label class="cookie-option">
        <input type="checkbox" data-cookie-marketing>
        <span><strong>Marketing</strong><small>Permite identificar interações relacionadas a campanhas nesta aba.</small></span>
      </label>
      <div class="cookie-actions">
        <button type="submit" value="cancel" class="button button--outline">Cancelar</button>
        <button type="button" class="button button--primary" data-cookie-save>Salvar preferências</button>
      </div>
      <a class="text-link" href="./privacidade.html">Política de privacidade</a>
    </form>
  </dialog>`;
}

export function renderMeasurement(active) {
  const encodeQuery = value => value.replaceAll('&', '&amp;');
  const hero = renderInsideHero({
    image: 'galeria-equipamentos.webp', compact: true, position: 'center 55%',
    label: 'Diagnóstico', title: 'Medição de teste',
    description: active ? 'Confira interações e preferências desta sessão de diagnóstico.' : 'O diagnóstico está pausado nesta compilação.',
  });
  if (!active) return hero;
  return `${hero}
  <section class="section measurement-panel" data-test-debug aria-labelledby="measurement-title">
    <div class="shell">
      <h2 id="measurement-title">Diagnóstico da sessão</h2>
      <p>Veja os eventos registrados nesta aba e seus destinos simulados conforme as suas preferências. Nenhum evento é enviado a serviços externos.</p>
      <p>Contêiner de referência <code>GTM-TGQTFXTN</code>.</p>
      <p data-test-consent role="status">GA4 desativado. Meta desativado.</p>
      <button type="button" class="button button--outline" data-cookie-open hidden>Preferências de cookies</button>
      <div class="measurement-controls" data-test-controls hidden>
        <h2>Simular interações</h2>
        <div class="actions">
          <button type="button" class="button button--outline" data-test-event="begin_checkout" data-plan="prime" data-unit="${altoSlug}">Simular início de matrícula</button>
          <a class="button button--outline" href="?${encodeQuery(pendingReturn)}" data-test-return="pendente">Simular retorno pendente</a>
          <a class="button button--outline" href="?${encodeQuery(paidReturn)}" data-test-return="pago">Simular retorno pago</a>
          <button type="button" class="button button--outline" data-test-event="click_whatsapp" data-unit="${altoSlug}">Simular clique no WhatsApp</button>
          <button type="button" class="button button--outline" data-test-event="click_directions" data-unit="${altoSlug}">Simular clique em Como chegar</button>
          <a class="button button--outline" href="?${encodeQuery(testCampaign)}">Usar campanha de teste</a>
          <a class="text-link" href="./franquias.html#interesse">Simular envio de formulário</a>
        </div>
        <p data-test-return-status></p>
      </div>
      <div class="measurement-log">
        <h2>Eventos desta sessão</h2>
        <p data-test-log-status role="status" aria-live="polite">Nenhum evento registrado.</p>
        <ol data-test-log></ol>
      </div>
      <noscript><p>Ative o JavaScript para testar a medição neste navegador.</p></noscript>
    </div>
  </section>`;
}
