import { actionIcon } from './icons.mjs';
import { imageAttributes, railImageSizes } from './media.mjs';

const alto = 'alto-de-pinheiros';
const gallery = [
  { unit: alto, title: 'Recepção', image: 'alto-gallery.webp', alt: 'Entrada com o logotipo iluminado da IZI Gym' },
  { unit: 'parque-10-de-novembro', title: 'Área de musculação' },
  { unit: alto, title: 'IZI Cycle', image: 'galeria-cycle.webp', alt: 'Bicicletas alinhadas no estúdio de luz azul' },
  { unit: alto, title: 'Cardio', image: 'galeria-cardio.webp', alt: 'Esteiras voltadas para as janelas' },
  { unit: alto, title: 'Equipamentos', image: 'galeria-equipamentos.webp', alt: 'Estação de musculação com plataforma e pesos' },
];

function galleryCard(photo, unit) {
  const { image = unit.image, alt = unit.alt, title } = photo;
  const section = unit.slug === alto ? '#fotos-unidade' : '';

  return `<a class="unit-slide unit-slide--photo unit-slide--location" href="./unidade-${unit.slug}.html${section}">
    <div class="unit-slide-media">
      <img ${imageAttributes(image, railImageSizes)} alt="${alt}" loading="lazy" decoding="async">
      <span class="unit-slide-action">${actionIcon('photo')}</span>
    </div>
    <div class="unit-slide-label"><p>${unit.name} · ${unit.city}</p><h3>${title}</h3></div>
  </a>`;
}

export function renderInsideHome(units) {
  return `
  <section class="section network inside-home" id="por-dentro" aria-labelledby="titulo-por-dentro">
    <span id="galeria" class="fragment-alias" aria-hidden="true"></span>
    <span id="interior" class="fragment-alias" aria-hidden="true"></span>
    <div class="shell section-head network-head" data-reveal>
      <div>
        <p class="eyebrow">São Paulo e Manaus</p>
        <h2 id="titulo-por-dentro">Por dentro da IZI.</h2>
      </div>
      <a class="button button--outline" href="./unidades.html">Ver todas as unidades</a>
    </div>
    <div class="network-rail" data-rail data-rail-loop data-scroll-scene="rail">
      <div class="network-track" data-rail-track role="region" aria-label="Fotos das unidades IZI em São Paulo e Manaus">
        ${gallery.map(photo => galleryCard(photo, units.find(unit => unit.slug === photo.unit))).join('')}
      </div>
      <div class="shell rail-footer">
        <a class="text-link" href="./unidade-alto-de-pinheiros.html#tour-unidade">Tour em vídeo de Alto de Pinheiros</a>
        <div class="rail-controls">
          <span class="rail-count" data-rail-count>01 / ${String(gallery.length).padStart(2, '0')}</span>
          <button type="button" data-rail-toggle hidden aria-label="Pausar a galeria de fotos" aria-pressed="false" title="Pausar carrossel"><span class="rail-playback-icon" aria-hidden="true"></span></button>
          <button type="button" data-rail-prev aria-label="Foto anterior"><span class="chevron chevron--back" aria-hidden="true"></span></button>
          <button type="button" data-rail-next aria-label="Próxima foto"><span class="chevron" aria-hidden="true"></span></button>
        </div>
      </div>
    </div>
  </section>
  `;
}
