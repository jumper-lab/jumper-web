import { renderInsideHero } from './inside-hero.mjs';
import { renderInterestForm } from './interest-form.mjs';
import { imageAttributes } from './media.mjs';

const instagram = 'https://www.instagram.com/izigym.brasil/';

const events = [
  {
    slug: 'izi-move',
    name: 'IZI Move',
    category: 'Treino em grupo',
    tagline: 'Um encontro para treinar em grupo e experimentar o movimento fora da rotina da academia.',
    image: 'group.webp',
    position: '69% 35%',
    cardImage: 'group.webp',
    imageAlt: 'Pessoas se exercitam no estúdio de bike indoor da IZI Gym',
    editorialTitle: 'Movimento para compartilhar.',
    body: 'O IZI Move reúne treino e convivência em uma proposta de encontro em grupo. É uma oportunidade de conhecer outras pessoas que também querem fazer do movimento parte da rotina.',
    updates: 'Acompanhe os canais da IZI para consultar a próxima edição, a programação e as orientações de participação.',
  },
  {
    slug: 'izi-run',
    name: 'IZI Run',
    category: 'Corrida em grupo',
    tagline: 'Corrida em comunidade para quem quer colocar mais movimento na rotina.',
    image: 'galeria-cardio.webp',
    position: 'center 38%',
    cardImage: 'community.webp',
    imageAlt: 'Grupo reunido em um espaço de treino da IZI Gym',
    editorialTitle: 'O movimento da corrida em grupo.',
    body: 'O IZI Run leva a ideia de treinar em comunidade para a corrida. Conheça a proposta se você quer voltar a correr ou encontrar companhia para incluir a corrida na rotina.',
    updates: 'Consulte os canais da IZI para encontrar as informações do próximo encontro. Confira percurso, ponto de encontro e condições de participação antes de ir.',
  },
];

function eventCard(event) {
  return `<article class="editorial-card">
    <img class="editorial-card-photo" ${imageAttributes(event.cardImage, '(max-width: 700px) calc(100vw - 2rem), 49vw')} alt="${event.imageAlt}" loading="lazy" decoding="async">
    <div class="editorial-card-copy">
      <p class="editorial-topic">${event.category}</p>
      <h3>${event.name}</h3>
      <p>${event.tagline}</p>
      <a class="button button--outline" href="./evento-${event.slug}.html">Conhecer ${event.name}</a>
    </div>
  </article>`;
}

function eventsIndex() {
  return `${renderInsideHero({
    image: 'community.webp',
    position: '69% 35%',
    label: 'Eventos IZI',
    title: 'A gente se move junto.',
    description: 'Conheça os encontros da IZI para treinar e correr em comunidade.',
    actions: `<a class="button button--primary" href="#agenda">Conhecer os encontros</a> <a class="button button--outline" href="${instagram}">Acompanhar a IZI</a>`,
  })}
  <section class="section" id="agenda" aria-labelledby="titulo-encontros">
    <div class="shell">
      <div class="section-head"><h2 id="titulo-encontros">Encontros IZI</h2></div>
      <div class="editorial-catalog">${events.map(eventCard).join('')}</div>
    </div>
  </section>
  <section class="section editorial-followup" id="edicoes" aria-labelledby="titulo-edicoes">
    <div class="shell editorial-split">
      <h2 id="titulo-edicoes">Veja o que está acontecendo.</h2>
      <div class="editorial-prose">
        <p>Para consultar a programação, acompanhe os comunicados da IZI no Instagram. Confira as informações de data, local e participação de cada encontro.</p>
        <a class="button button--primary" href="${instagram}">Acompanhar no Instagram</a>
      </div>
    </div>
  </section>`;
}

function eventDetail(event) {
  return `${renderInsideHero({
    image: event.image,
    position: event.position,
    label: `Eventos IZI · ${event.category}`,
    title: event.name,
    description: event.tagline,
    actions: '<a class="button button--primary" href="#proxima-edicao">Acompanhar o encontro</a> <a class="button button--outline" href="#inscricao">Escolher unidade de interesse</a>',
  })}
  <section class="section" id="proxima-edicao" aria-labelledby="titulo-proxima-edicao">
    <div class="shell editorial-split">
      <div class="editorial-prose">
        <h2 id="titulo-proxima-edicao">${event.editorialTitle}</h2>
        <p>${event.body}</p>
      </div>
      <aside class="editorial-aside">
        <h3>Próximo encontro</h3>
        <p>${event.updates}</p>
        <a class="text-link" href="${instagram}">Acompanhar no Instagram</a>
      </aside>
    </div>
  </section>
  ${renderInterestForm(event.name)}
  <section class="section editorial-followup" aria-labelledby="titulo-outros-encontros">
    <div class="shell editorial-split">
      <h2 id="titulo-outros-encontros">Mais encontros para se mover.</h2>
      <div class="editorial-prose">
        <p>Conheça outras maneiras de treinar e correr em grupo com a IZI.</p>
        <a class="text-link" href="./eventos.html#agenda">Ver todos os encontros</a>
      </div>
    </div>
  </section>`;
}

export function renderEvents(slug = '') {
  const event = events.find(item => item.slug === slug);
  return event ? eventDetail(event) : eventsIndex();
}
