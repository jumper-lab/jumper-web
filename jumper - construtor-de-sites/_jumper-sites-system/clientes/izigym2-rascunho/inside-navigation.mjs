import { units } from './units.mjs';

const routesByPage = {
  planos: ['Planos', './planos.html'],
  unidades: ['Unidades', './unidades.html'],
  protocolos: ['Protocolos', './protocolos.html'],
  eventos: ['Eventos', './eventos.html#agenda'],
  franquias: ['Seja franqueado'],
};

function escapeLabel(text) {
  return String(text).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

export function renderInsideNavigation({ page, slug, title }) {
  if (page === 'home') return '';

  const links = [['Início', './index.html']];
  const section = routesByPage[page];
  const unit = page === 'unidade' ? units.find(item => item.slug === slug) : null;
  if (unit) links.push(['Unidades', './unidades.html?cidade=' + encodeURIComponent(unit.citySlug), ' data-city-return']);
  if (slug && section?.[1]) links.push(section);

  const current = unit?.name || (!slug && section?.[0]) || title.replace(/\s*\|\s*IZI Gym$/, '');
  return `<nav class="inside-navigation" aria-label="Caminho da página">
    <div class="shell">
      <ol>
        ${links.map(([label, href, attributes = '']) => `<li><a href="${href}"${attributes}>${escapeLabel(label)}</a></li>`).join('')}
        <li><span aria-current="page">${escapeLabel(current)}</span></li>
      </ol>
    </div>
  </nav>`;
}
