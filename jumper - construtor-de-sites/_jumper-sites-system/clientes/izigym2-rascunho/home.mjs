import { renderInsideHome } from './inside-home.mjs';
import { renderPlanCards, renderPlanUnitField } from './plans.mjs';
import { actionIcon } from './icons.mjs';
import { coverImageSizes, imageAttributes, railImageSizes } from './media.mjs';
import { altoSlug, units } from './units.mjs';

const alto = units.find(unit => unit.slug === altoSlug);
const altoHours = alto.hours.map(([day, time]) => `${day}, das ${time}.`).join(' ');

const experiences = [
  { id: 'forca', name: 'Força', context: 'Musculação', title: 'Musculação e cardio.', text: 'Encontre espaço para treinar, ganhar confiança e fazer do movimento parte da sua rotina.', image: 'strength.webp', alt: 'Equipamentos de musculação na IZI Gym', link: './unidades.html', action: 'Conheça os espaços' },
  { id: 'energia', name: 'Energia', context: 'Bike indoor', title: 'Aulas em grupo.', text: 'Experimente treinar em companhia, com modalidades para diferentes ritmos e interesses.', image: 'group.webp', alt: 'Pessoa se exercita em uma sala de bike indoor da IZI', link: './unidades.html', action: 'Ver unidades' },
  { id: 'longevidade', name: 'Longevidade', context: 'Protocolos', title: 'Treino em cada fase.', text: 'Conheça a proposta da IZI para quem quer começar, retomar ou manter uma rotina de treino a partir dos 40.', image: 'training.webp', alt: 'Pessoas em uma aula com colchonetes', link: './protocolo-longevidade.html', action: 'Conheça o IZI Longevidade' },
];

const questions = [
  ['Qual é a diferença entre IZI ONE e IZI PRIME?', 'O ONE é voltado à unidade de matrícula. O PRIME oferece mais opções para treinar na rede, conforme as condições do plano.', './planos.html', 'Comparar planos'],
  ['Quanto custam os planos?', 'Os valores exibidos do ONE e do PRIME são os mesmos em todas as unidades. O IZI GO está sob consulta.', '#planos', 'Ver planos'],
  ['Quais são as formas de pagamento e a vigência?', 'As condições de pagamento e vigência aparecem na contratação e podem variar por plano.', './planos.html', 'Ver opções'],
  ['Como funciona o cancelamento?', 'Fale com a unidade de matrícula para confirmar o procedimento e as condições do seu contrato.', './unidades.html', 'Ver unidades'],
  ['Posso trancar minha matrícula?', 'Consulte sua unidade sobre os critérios e a documentação aplicável ao seu plano.', './unidades.html', 'Ver unidades'],
  ['A academia tem estacionamento?', 'A unidade Alto de Pinheiros tem estacionamento no condomínio. Confirme as condições de uso na recepção.', './unidade-alto-de-pinheiros.html', 'Ver a unidade'],
  ['Como funcionam os armários e vestiários?', 'Em Alto de Pinheiros, os armários são rotativos. Leve seu cadeado e retire seus itens após o treino.', './unidade-alto-de-pinheiros.html', 'Conhecer o espaço'],
  ['As unidades são acessíveis?', 'Em Alto de Pinheiros, há acesso por elevador. Consulte as demais unidades para conhecer a estrutura.', './unidades.html', 'Ver unidades'],
  ['O que é o IZI Relax?', 'Consulte a unidade sobre os serviços de relaxamento disponíveis e as condições de acesso.', './planos.html', 'Ver opções'],
  ['Posso experimentar um treino?', 'A unidade pode informar como visitar a academia, quais condições estão disponíveis e como funcionam os convites.', './unidades.html', 'Encontrar uma unidade'],
  ['Quais são os horários de Alto de Pinheiros?', altoHours, './unidade-alto-de-pinheiros.html', 'Ver a unidade'],
  ['Como consulto TotalPass ou Wellhub?', 'A disponibilidade deve ser confirmada com a sua unidade.', './unidades.html', 'Ver unidades'],
];

function unitCard({ location, name, slug, image, alt, railNote }) {
  return `<a class="unit-slide unit-slide--photo unit-slide--location" href="./unidade-${slug}.html">
    <div class="unit-slide-media">
      <img ${imageAttributes(image, railImageSizes)} alt="${alt}" loading="lazy" decoding="async">
      ${railNote ? `<span class="unit-photo-note">${railNote}</span>` : ''}
      <span class="unit-slide-action">${actionIcon('location')}</span>
    </div>
    <div class="unit-slide-label"><p>${location}</p><h3>${name}</h3></div>
  </a>`;
}

function experienceImageSizes(image) {
  return image === 'strength.webp'
    ? '(max-width: 560px) calc(167vw - 3.5rem), (max-width: 820px) 96vw, min(58vw, 75rem)'
    : '(max-width: 560px) calc(100vw - 2rem), (max-width: 820px) 54vw, min(36vw, 43rem)';
}

function switchLinks(items, prefix) {
  return items.map(({ id, name, context }) => {
    const label = context ? `<span class="experience-context" aria-hidden="true">[${context}]</span>` : '';
    return `<a href="#${prefix}-${id}" data-choice="${prefix}-${id}">${name}${label}</a>`;
  }).join('');
}

export const home = `
<main id="conteudo" tabindex="-1">
  <section class="hero scene-hero" id="topo" data-scroll-scene="hero" aria-labelledby="titulo-home">
    <div class="scene-copy">
      <p class="eyebrow">Academia e bem-estar</p>
      <h1 id="titulo-home"><span class="hero-line"><span>Treine no</span></span>
        <span class="hero-line hero-line--accent"><span>seu ritmo.</span></span></h1>
      <p class="scene-description">Musculação, aulas coletivas e uma rede para fazer do movimento parte da sua vida.</p>
      <div class="actions">
        <a class="button button--light" href="./planos.html" data-plan-link>Conheça os planos ${actionIcon('comparison')}</a>
        <a class="button button--outline" href="#rede">Ver unidades</a>
      </div>
    </div>
    <figure class="scene-frame">
      <div class="scene-slides" data-hero-slides>
        <picture class="scene-slide" data-hero-current>
          <source media="(max-aspect-ratio: 4/5)" width="910" height="1133"
            srcset="./assets/hero-portrait-640.webp 640w, ./assets/hero-portrait-910.webp 910w" sizes="max(111vw, 89vh)">
          <img class="scene-image" ${imageAttributes('hero.webp', coverImageSizes('hero.webp', '100vh', 1.11))} fetchpriority="high"
            alt="Pessoas se alongam com os braços erguidos durante uma aula coletiva">
        </picture>
        <template>
          <picture class="scene-slide scene-slide--strength" aria-hidden="true">
            <img class="scene-image" ${imageAttributes('strength.webp', coverImageSizes('strength.webp', '100vh', 1.11))} fetchpriority="low" decoding="async" alt="">
          </picture>
        </template>
        <template>
          <picture class="scene-slide scene-slide--cycle" aria-hidden="true">
            <img class="scene-image" ${imageAttributes('group.webp', coverImageSizes('group.webp', '100vh', 1.11))} fetchpriority="low" decoding="async" alt="">
          </picture>
        </template>
      </div>
    </figure>
    <button class="scene-toggle" type="button" data-hero-toggle aria-label="Pausar slideshow do banner" aria-pressed="false" hidden>
      <span class="rail-playback-icon" aria-hidden="true"></span>
    </button>
  </section>

  <section class="section network" id="rede" aria-labelledby="titulo-unidades">
    <span id="unidade" class="fragment-alias" aria-hidden="true"></span>
    <span id="pass" class="fragment-alias" aria-hidden="true"></span>
    <div class="shell section-head network-head" data-reveal>
      <div><p class="eyebrow">A rede IZI Gym</p><h2 id="titulo-unidades">Encontre sua IZI.</h2></div>
      <nav class="city-choices" aria-label="Encontre uma unidade">
        <a class="button button--outline" href="./unidades.html?cidade=sao-paulo">São Paulo <span>SP</span></a>
        <a class="button button--outline" href="./unidades.html?cidade=manaus">Manaus <span>AM</span></a>
      </nav>
    </div>
    <div class="network-rail" data-rail data-rail-loop data-scroll-scene="rail">
      <div class="network-track" data-rail-track role="region" aria-label="Unidades IZI Gym">
        ${units.map(unitCard).join('')}
      </div>
      <div class="shell rail-footer">
        <a class="text-link" href="./unidades.html">Todas as unidades</a>
        <div class="rail-controls">
          <span class="rail-count" data-rail-count>01 / ${String(units.length).padStart(2, '0')}</span>
          <button type="button" data-rail-toggle hidden aria-label="Pausar carrossel de unidades" aria-pressed="false" title="Pausar carrossel"><span class="rail-playback-icon" aria-hidden="true"></span></button>
          <button type="button" data-rail-prev aria-label="Unidade anterior"><span class="chevron chevron--back" aria-hidden="true"></span></button>
          <button type="button" data-rail-next aria-label="Próxima unidade"><span class="chevron" aria-hidden="true"></span></button>
        </div>
      </div>
    </div>
  </section>

  <section class="section performance" id="experiencias" aria-labelledby="titulo-experiencias">
    <span id="academia" class="fragment-alias" aria-hidden="true"></span>
    <div class="shell">
      <div class="performance-head" data-reveal>
        <p class="eyebrow">Experiências IZI</p>
        <h2 id="titulo-experiencias">O movimento tem muitas formas.</h2>
      </div>
      <div class="performance-switch" data-switch data-hover-switch data-layered-switch data-reveal>
        <div class="choice-nav experience-choices" aria-label="Escolha uma experiência" data-choice-controls>
          ${switchLinks(experiences, 'experiencia')}
        </div>
        <div class="choice-content">
          ${experiences.map(({ id, title, text, image, alt, link, action }) => `
            <article class="experience-panel" id="experiencia-${id}" data-choice-panel>
              <div class="experience-media"><img ${imageAttributes(image, experienceImageSizes(image))} alt="${alt}" loading="lazy" decoding="async"></div>
              <div class="experience-copy">
                <h3>${title}</h3><p>${text}</p>
                <a class="text-link experience-link" href="${link}">${action}</a>
              </div>
            </article>`).join('')}
        </div>
      </div>
    </div>
  </section>

  <section class="section plan-studio" id="planos" data-scroll-scene="plan" data-enrollment-section aria-labelledby="titulo-planos" tabindex="-1">
    <div class="shell">
      <div class="plan-studio-title" data-reveal>
        <div><p class="eyebrow">Planos IZI</p><h2 id="titulo-planos">Planos por unidade.</h2></div>
        ${renderPlanUnitField()}
      </div>
      ${renderPlanCards({ home: true })}
      <div class="plan-foot">
        <p>Oferta do PRIME válida até 30/12/2026. <a href="./regulamentos.html">Informações da oferta</a></p>
        <a class="text-link" href="./planos.html#comparativo" data-plan-link>Comparar os três planos ${actionIcon('comparison')}</a>
      </div>
    </div>
  </section>

  <section class="event-scene" data-scroll-scene="event" aria-labelledby="titulo-eventos">
    <img ${imageAttributes('community.webp', coverImageSizes('community.webp', 'clamp(28rem, 57vw, 59rem)', 1.11))} alt="Grupo reunido na academia, sorrindo diante da câmera" loading="lazy" decoding="async">
    <div class="event-scrim"></div>
    <div class="shell event-copy" data-reveal>
      <p class="eyebrow">IZI Move · IZI Run</p>
      <h2 id="titulo-eventos">A gente se move junto.</h2>
      <div class="actions">
        <a class="button button--light" href="./evento-izi-run.html">Conheça o IZI Run ${actionIcon('calendar')}</a>
        <a class="button button--outline" href="./eventos.html#agenda">Ver agenda de eventos</a>
      </div>
    </div>
  </section>

  ${renderInsideHome(units)}

  <section class="expansion-panel" id="franquias" data-scroll-scene="expansion" aria-labelledby="titulo-franquias">
    <div class="shell expansion-inner">
      <div class="expansion-copy" data-reveal>
        <p class="eyebrow">Seja franqueado</p>
        <h2 id="titulo-franquias">Leve a IZI à sua cidade.</h2>
        <p>Conheça o modelo de negócio e converse com a equipe de expansão.</p>
        <a class="button button--primary" href="./franquias.html">Conheça a franquia ${actionIcon('storefront')}</a>
      </div>
    </div>
  </section>
  <section class="section home-faq" id="faq" aria-labelledby="titulo-faq">
    <div class="shell split">
      <div data-reveal><p class="eyebrow">Perguntas frequentes</p><h2 id="titulo-faq">Antes de começar.</h2></div>
      <div class="faq">
        ${questions.map(([question, answer, href, label]) => `<details>
          <summary>
            <span class="faq-question">${question}</span>
            <span class="faq-icon" aria-hidden="true"></span>
          </summary>
          <p>${answer} <a class="text-link" href="${href}"${href === './planos.html' ? ' data-plan-link' : ''}>${label}</a></p>
        </details>`).join('')}
      </div>
    </div>
  </section>
  <section class="home-close" aria-labelledby="titulo-proximo-passo">
    <div class="shell home-close-inner" data-reveal>
      <h2 id="titulo-proximo-passo">Seu próximo treino começa aqui.</h2>
      <a class="button button--primary" href="#planos">Matricule-se ${actionIcon('membership')}</a>
    </div>
  </section>
</main>`;
