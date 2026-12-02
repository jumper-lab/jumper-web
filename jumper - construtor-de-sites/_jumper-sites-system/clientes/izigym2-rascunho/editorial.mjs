import { plans } from './plans.mjs';
import { units } from './units.mjs';
import { renderInsideHero } from './inside-hero.mjs';

export const editorialContent = {
  units: units.map(unit => ({
    id: unit.slug,
    slug: unit.slug,
    title: unit.name,
    city: unit.city,
    state: unit.state,
    status: unit.status,
    address: unit.address?.street ?? '',
    hours: unit.hours?.map(([day, time]) => day + ' — ' + time).join('\n') ?? '',
    summary: unit.summary,
    image: unit.image,
    alt: unit.alt,
  })),
  campaigns: [{
    id: 'campanha-teste',
    slug: 'campanha-teste',
    title: 'Oferta de dezembro · exemplo',
    summary: 'Confira os planos disponíveis para começar na IZI.',
    start: '2026-12-01',
    end: '2026-12-30',
    image: 'hero.webp',
    alt: 'Pessoas em uma aula coletiva',
    cta: 'Ver planos',
    destination: './planos.html',
    terms: 'Exemplo para simular o período de exibição.',
  }],
  events: [
    { id: 'izi-move', slug: 'izi-move', title: 'IZI Move', status: 'pending', summary: 'Treine em grupo e viva o movimento além da rotina da academia.', image: 'hero.webp', alt: 'Pessoas em uma aula coletiva' },
    { id: 'izi-run', slug: 'izi-run', title: 'IZI Run', status: 'pending', summary: 'Corrida em comunidade para inserir mais movimento na rotina.', image: 'community.webp', alt: 'Grupo reunido na academia' },
  ],
  plans: plans.map(plan => ({
    id: plan.id,
    title: 'IZI ' + plan.name,
    price: plan.price ?? '',
    period: plan.period ?? '',
    summary: plan.summary,
    benefits: plan.benefits?.join('\n') ?? '',
    terms: plan.terms,
    commitment: plan.commitment ?? '',
    offer: plan.offer ?? '',
  })),
  faq: [{
    id: 'faq-planos',
    title: 'Os valores dos planos são iguais em todas as unidades?',
    location: 'home',
    answer: 'Os valores exibidos do ONE e do PRIME são os mesmos em todas as unidades. Consulte a equipe sobre o IZI GO.',
  }],
  pages: [{
    id: 'home',
    slug: 'home',
    title: 'Treine no seu ritmo.',
    type: 'page',
    summary: 'Musculação, aulas coletivas e uma rede para fazer do movimento parte da sua vida.',
    image: 'hero.webp',
    alt: 'Pessoas em uma aula coletiva',
    cta: 'Veja os planos',
    destination: './planos.html',
  }],
};

export function renderEditorial() {
  const data = JSON.stringify(editorialContent).replaceAll('<', '\\u003c');
  return `<div class="editorial" data-editorial>
    ${renderInsideHero({
      image: 'banner-editorial.webp', compact: true, position: 'center 49%',
      label: 'Gestão de conteúdo', title: 'Painel editorial',
      description: 'Edite e visualize conteúdos de unidades, campanhas, eventos e planos.',
    })}
    <section class="section editorial-main" aria-label="Edição de conteúdo">
      <div class="shell">
        <p class="editorial-notice">Piloto local, sem publicação ou login. Os rascunhos ficam neste navegador. Use dados de teste.</p>
        <noscript><p>Ative o JavaScript para editar e visualizar rascunhos.</p></noscript>
        <div data-editorial-workspace hidden>
          <div class="editorial-nav" role="group" aria-label="Tipos de conteúdo">
            <button type="button" data-editorial-group="units">Unidades</button>
            <button type="button" data-editorial-group="campaigns">Campanhas</button>
            <button type="button" data-editorial-group="events">Eventos</button>
            <button type="button" data-editorial-group="plans">Planos</button>
            <button type="button" data-editorial-group="faq">FAQ</button>
            <button type="button" data-editorial-group="pages">Páginas e LPs</button>
          </div>
          <p class="editorial-status" data-editorial-status role="status"></p>
          <div class="editorial-layout">
            <div class="editorial-edit">
              <h2 data-editorial-heading>Unidades</h2>
              <div class="editorial-picker">
                <label for="editorial-item">Registro
                  <select id="editorial-item" data-editorial-picker></select>
                </label>
                <button class="button button--outline" type="button" data-editorial-new>Novo registro</button>
              </div>
              <form data-editorial-form method="dialog">
                <div class="editorial-fields" data-editorial-fields></div>
                <div class="actions editorial-actions">
                  <button type="submit" class="button button--primary">Salvar rascunho</button>
                  <button type="button" class="button button--outline" data-editorial-preview>Visualizar prévia</button>
                </div>
              </form>
            </div>
            <section class="editorial-preview" aria-labelledby="editorial-preview-title">
              <h2 id="editorial-preview-title">Prévia do rascunho</h2>
              <p data-editorial-placeholder>Escolha “Visualizar prévia” para conferir como o conteúdo aparece.</p>
              <div data-editorial-preview-date hidden>
                <label for="editorial-date">Data de referência</label>
                <input type="date" id="editorial-date" data-editorial-date required aria-describedby="editorial-date-help">
                <small id="editorial-date-help">A campanha usa a data de São Paulo, incluindo o último dia da vigência.</small>
              </div>
              <div data-editorial-preview-content aria-live="polite"></div>
              <p data-editorial-preview-note class="editorial-preview-note" hidden>Prévia local. Os botões são ilustrativos.</p>
            </section>
          </div>
        </div>
      </div>
    </section>
    <script type="application/json" data-editorial-seed>${data}</script>
  </div>`;
}
