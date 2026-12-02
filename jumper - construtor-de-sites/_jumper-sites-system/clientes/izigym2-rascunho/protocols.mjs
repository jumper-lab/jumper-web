import { renderInsideHero } from './inside-hero.mjs';
import { renderInterestForm } from './interest-form.mjs';
import { imageAttributes } from './media.mjs';

const instagram = 'https://www.instagram.com/izigym.brasil/';

const protocols = {
  longevidade: {
    name: 'IZI Longevidade',
    audience: 'A partir dos 40 anos',
    intro: 'Uma proposta de treino para começar, retomar ou manter uma rotina de movimento a partir dos 40.',
    image: 'training.webp',
    position: '55% 43%',
    imageAlt: 'Pessoas em uma aula sobre colchonetes',
    editorialTitle: 'O movimento em cada etapa da vida.',
    body: [
      'Começar depois dos 40, voltar após uma pausa ou seguir com o treino que já faz parte da sua vida são pontos de partida diferentes. A proposta do IZI Longevidade é acolher essas rotinas.',
      'Se você está buscando uma unidade para voltar a treinar, conheça os espaços e as modalidades da IZI. Para saber sobre a participação no programa, consulte a equipe da unidade de seu interesse.',
    ],
    faq: [
      ['A proposta é só para quem já treina?', 'O IZI Longevidade contempla quem já treina, quem quer voltar e quem está começando.'],
      ['Como saber quais unidades participam?', 'Consulte a equipe da unidade de seu interesse para saber sobre o programa e as atividades disponíveis.'],
    ],
  },
  'glp-1': {
    name: 'IZI GLP-1 Training',
    audience: 'Treino com acompanhamento de saúde já estabelecido',
    intro: 'Uma proposta de treino da IZI para alunos em uso de GLP-1 com acompanhamento de um profissional de saúde.',
    image: 'banner-glp1.webp',
    imageAlt: 'Equipamentos de musculação da IZI Gym',
    editorialTitle: 'Como o treino entra na rotina.',
    body: [
      'O IZI GLP-1 Training foi pensado para tratar do treino na academia. As decisões sobre medicação e tratamento pertencem ao acompanhamento feito pelo profissional responsável.',
      'Acompanhe os canais da IZI para informações sobre unidades e formas de participação.',
    ],
    faq: [
      ['O programa oferece acompanhamento de saúde?', 'A proposta da IZI é voltada a exercícios na academia. Para orientações sobre tratamento e medicação, consulte o profissional que acompanha você.'],
      ['Como acompanhar o lançamento?', `Acompanhe o <a href="${instagram}">Instagram da IZI Gym</a> para ver os comunicados sobre o programa.`],
    ],
  },
};

function renderOverview() {
  return `${renderInsideHero({
    image: 'galeria-cycle.webp',
    label: 'Protocolos IZI',
    title: 'Treino em cada fase.',
    description: 'Conheça as propostas da IZI para diferentes momentos da sua rotina de treino.',
    actions: '<a class="button button--primary" href="#programas">Explorar protocolos</a>',
  })}
  <section class="section" id="programas" aria-labelledby="titulo-programas">
    <div class="shell">
      <div class="section-head"><h2 id="titulo-programas">Conheça os protocolos</h2></div>
      <div class="editorial-catalog">
        ${Object.entries(protocols).map(([slug, program]) => `<article class="editorial-card">
          <img class="editorial-card-photo" ${imageAttributes(program.image, '(max-width: 700px) calc(100vw - 2rem), 49vw')} alt="${program.imageAlt}" loading="lazy" decoding="async">
          <div class="editorial-card-copy">
            <p class="editorial-topic">${program.audience}</p>
            <h3>${program.name}</h3>
            <p>${program.intro}</p>
            <a class="text-link" href="./protocolo-${slug}.html">Conhecer ${program.name}</a>
          </div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderProgram(program) {
  return `${renderInsideHero({
    image: program.image,
    position: program.position,
    label: 'Protocolos IZI',
    title: program.name,
    description: program.intro,
    actions: '<a class="button button--primary" href="#como-funciona">Entender a proposta</a> <a class="button button--outline" href="#inscricao">Escolher unidade de interesse</a>',
  })}
  <section class="section" id="como-funciona" aria-labelledby="titulo-como-funciona">
    <div class="shell editorial-split">
      <div class="editorial-prose">
        <p class="editorial-topic">${program.audience}</p>
        <h2 id="titulo-como-funciona">${program.editorialTitle}</h2>
        ${program.body.map(paragraph => `<p>${paragraph}</p>`).join('')}
      </div>
      <aside class="editorial-aside">
        <h3>Treino na rede IZI</h3>
        <p>Consulte endereços, horários e contatos para conhecer a academia mais conveniente para você.</p>
        <a class="text-link" href="./unidades.html">Encontrar uma unidade</a>
      </aside>
    </div>
  </section>
  <section class="section" id="duvidas-protocolo" aria-labelledby="titulo-duvidas-protocolo">
    <div class="shell editorial-split">
      <h2 id="titulo-duvidas-protocolo">Dúvidas sobre o protocolo</h2>
      <div class="editorial-prose">
        <div class="faq">
          ${program.faq.map(([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`).join('')}
        </div>
        <a class="text-link editorial-return" href="./protocolos.html">Ver todos os protocolos</a>
      </div>
    </div>
  </section>
  ${renderInterestForm(program.name)}`;
}

export function renderProtocols(slug) {
  return Object.hasOwn(protocols, slug) ? renderProgram(protocols[slug]) : renderOverview();
}
