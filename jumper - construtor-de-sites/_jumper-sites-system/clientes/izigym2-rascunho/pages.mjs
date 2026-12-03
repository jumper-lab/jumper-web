import { planSelectionHref, renderPlanCards, renderPlanUnitField, planNote, plans } from "./plans.mjs";
import { altoSlug, units } from "./units.mjs";
import { renderEvents } from "./events.mjs";
import { renderProtocols } from "./protocols.mjs";
import { renderLegal } from "./legal.mjs";
import { renderEditorial } from "./editorial.mjs";
import { renderMeasurement } from "./measurement.mjs";
import { imageAttributes, railImageSizes } from "./media.mjs";
import { renderInsideHero } from "./inside-hero.mjs";
import { renderFranchises } from "./franchises.mjs";

const route = (page, slug) => "?pagina=" + page + (slug ? "&amp;slug=" + slug : "");

function action(label, href, primary = false, event = null) {
  const measurement = event ? ` data-test-event="${event.name}" data-unit="${event.unit}"` : "";
  return '<a class="button' + (primary ? " button--primary" : " button--outline") + '" href="' + href + '"' + measurement + '>' + label + "</a>";
}

function tile(title, content, { label = "", image = "", alt = "", note = "", actions = "", attributes = "" } = {}) {
  return `<article class="tile"${attributes ? " " + attributes : ""}>
    ${image ? `<figure class="tile-media"><img ${imageAttributes(image, "(max-width: 680px) calc(100vw - 2rem), 34vw")} alt="${alt}" loading="lazy" decoding="async">${note ? `<figcaption>${note}</figcaption>` : ""}</figure>` : ""}
    <div class="tile-body">
      ${label ? `<p class="eyebrow">${label}</p>` : ""}
      <h3>${title}</h3>
      ${content}
      ${actions}
    </div>
  </article>`;
}

function section(title, body, label = "", attributes = "") {
  return `<section class="section"${attributes ? " " + attributes : ""}>
    <div class="shell">
      <div class="section-head"><div>${label ? `<p class="eyebrow">${label}</p>` : ""}<h2>${title}</h2></div></div>
      ${body}
    </div>
  </section>`;
}

function faq(items) {
  return `<div class="faq">${items.map(([question, answer]) => `<details>
    <summary>${question}</summary><p>${answer}</p>
  </details>`).join("")}</div>`;
}

function plansPage() {
  const [prime, one] = plans;
  const comparison = [
    ["Onde treinar", ["Qualquer unidade", "Unidade da matrícula", "Consulte a equipe"]],
    ["Mensalidade", [`R$ ${prime.price} ${prime.period}. ${prime.terms}`, `R$ ${one.price}/mês`, "Sob consulta"]],
    ["Permanência", [prime.commitment, one.terms, "Consulte a equipe"]],
  ];
  return renderInsideHero({
    image: "strength.webp", position: "center 58%",
    label: "Planos IZI", title: "Seu treino, sua escolha.",
    description: "Compare o que cada plano oferece e encontre o que faz sentido para sua rotina.",
    actions: action("Escolher meu plano", "#lista-planos", true) + action("Comparar planos", "#comparativo"),
  })
    + `<section class="section" id="lista-planos" data-enrollment-section aria-labelledby="titulo-lista-planos" tabindex="-1">
      <div class="shell">
        <div class="plan-studio-title"><h2 id="titulo-lista-planos">Encontre seu plano</h2>${renderPlanUnitField()}</div>
        ${renderPlanCards()}${planNote}
      </div>
    </section>`
    + `<section class="section" id="comparativo" data-enrollment-section><div class="shell">
      <div class="section-head"><h2>Compare as opções</h2></div>
      <div class="comparison-wrap" role="region" aria-label="Comparação de planos" tabindex="0">
        <table class="comparison" role="table">
          <caption>Valores exibidos para todas as unidades IZI.</caption>
          <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">O que comparar</th>${plans.map(plan => `<th scope="col" role="columnheader">IZI ${plan.name}</th>`).join("")}</tr></thead>
          <tbody role="rowgroup">
            ${comparison.map(([label, values]) => `<tr role="row">
              <th scope="row" role="rowheader">${label}</th>
              ${values.map((value, index) => `<td role="cell"><span class="comparison-plan" aria-hidden="true">IZI ${plans[index].name}</span><span>${value}</span></td>`).join("")}
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="actions comparison-actions">${action("Escolher um plano", "#lista-planos", true)}</div>
    </div></section>`
    + section("Dúvidas sobre os planos", faq([
      ["Como faço a matrícula?", 'Escolha um plano na <a href="#lista-planos">lista de opções</a>. A unidade de matrícula aparece no botão de acesso ao checkout.'],
      ["Os valores são iguais em todas as unidades?", "Os valores exibidos do ONE e do PRIME são os mesmos em todas as unidades. Consulte a equipe sobre o IZI GO."],
    ]));
}

function mapHref(unit, directions = false) {
  const place = [unit.address.street, unit.address.district, unit.city, unit.state].filter(Boolean).join(", ");
  const query = encodeURIComponent(place);
  return directions
    ? `https://www.google.com/maps/dir/?api=1&amp;destination=${query}`
    : `https://www.google.com/maps/search/?api=1&amp;query=${query}`;
}

function unitMap(unit) {
  const { mapEmbed } = unit.address;
  if (!mapEmbed) return action("Localizar a avenida", mapHref(unit));

  return `<details class="unit-map" data-unit-map>
    <summary>Ver mapa</summary>
    <div class="unit-map-body">
      <template><iframe src="${mapEmbed.replaceAll("&", "&amp;")}" title="Mapa de ${unit.name}" referrerpolicy="no-referrer"></iframe></template>
      <a class="text-link" href="${unit.googleBusinessProfile || mapHref(unit)}">Abrir no Google Maps</a>
    </div>
  </details>`;
}

function unitStatus(unit) {
  return unit.status === "open" ? '<span class="unit-status unit-status--open">Aberta</span>' : "";
}

function unitsPage() {
  const cities = [["todas", "Todas as cidades"], ...new Map(units.map(unit => [unit.citySlug, unit.city]))];
  return renderInsideHero({
    image: "banner-unidades.webp", position: "center 48%",
    label: "Unidades IZI", title: "Encontre sua IZI.",
    description: "Explore a rede em São Paulo e Manaus e veja endereços, horários e canais de atendimento.",
    actions: action("Buscar por cidade", "#lista-unidades", true) + action("Ver mapas", "#mapa-unidades"),
  })
    + section("Escolha uma cidade", `<div class="chips" role="group" aria-label="Filtrar unidades por cidade">
      ${cities.map(([value, label], i) => `<button class="chip" type="button" data-city-filter="${value}" aria-pressed="${i === 0}">${label}</button>`).join("")}
    </div>
    <p class="sr-only" role="status" data-unit-result></p>
    <div class="card-grid unit-directory-grid">${units.map(unit => tile(unit.nameLines.join(" <br>"), unitStatus(unit) + "<p>" + unit.summary + "</p>", {
      label: unit.location,
      image: unit.image,
      alt: unit.alt,
      note: unit.note,
      attributes: 'data-unit-city="' + unit.citySlug + '"',
      actions: action("Conhecer unidade", route("unidade", unit.slug)),
    })).join("")}</div>`, "", 'id="lista-unidades"')
    + section("Onde estamos", `<div class="card-grid">
      ${units.map(unit => `<article class="unit-map-card" data-unit-map-city="${unit.citySlug}">
        <p class="eyebrow">${unit.location}</p>
        <h3>${unit.name}</h3>
        <p>${unit.address.street}</p>
        ${unitMap(unit)}
      </article>`).join("")}
    </div>`, "", 'id="mapa-unidades"');
}

function altoGallery() {
  const photos = [
    ["alto.webp", "O espaço", "Vista geral da área de treino em Alto de Pinheiros"],
    ["strength.webp", "Treino de força", "Equipamentos de musculação da IZI Gym Alto de Pinheiros"],
    ["alto-gallery.webp", "Por dentro da IZI", "Outro ângulo da unidade Alto de Pinheiros"],
  ];

  return `<section class="section network unit-photo-rail" aria-labelledby="fotos-unidade">
    <div class="shell section-head network-head">
      <div><p class="eyebrow">Alto de Pinheiros</p><h2 id="fotos-unidade">Veja por dentro.</h2></div>
    </div>
    <div class="network-rail" data-rail>
      <div class="network-track" data-rail-track role="region" aria-label="Fotos da IZI Gym Alto de Pinheiros">
        ${photos.map(([image, title, alt]) => `<figure class="unit-slide unit-slide--photo">
          <img ${imageAttributes(image, railImageSizes)} alt="${alt}" loading="lazy" decoding="async">
          <figcaption class="unit-slide-label"><h3>${title}</h3></figcaption>
        </figure>`).join("")}
      </div>
      <div class="shell rail-footer">
        <a class="text-link" href="#tour-unidade">Veja o tour em vídeo</a>
        <div class="rail-controls">
          <span class="rail-count" data-rail-count>01 / 03</span>
          <button type="button" data-rail-prev aria-label="Foto anterior"><span class="chevron chevron--back" aria-hidden="true"></span></button>
          <button type="button" data-rail-next aria-label="Próxima foto"><span class="chevron" aria-hidden="true"></span></button>
        </div>
      </div>
    </div>
  </section>
  <section class="section unit-tour" id="tour-unidade" aria-labelledby="titulo-tour-unidade">
    <div class="shell split">
      <div class="section-head">
        <p class="eyebrow">Tour da academia</p>
        <h2 id="titulo-tour-unidade">Conheça a IZI em vídeo.</h2>
        <p>Um passeio pelos ambientes de treino da academia.</p>
        <details class="unit-tour-description" id="descricao-tour">
          <summary>Descrição do tour em vídeo</summary>
          <p>O vídeo mostra o interior da unidade Alto de Pinheiros. A câmera passa sob um letreiro iluminado e aproxima-se dos equipamentos de treino. Em seguida, percorre fileiras de esteiras e aparelhos de cardio e mostra detalhes dos painéis e dos assentos das máquinas.</p>
        </details>
      </div>
      <video class="unit-tour-video" width="800" height="450" controls playsinline preload="none" poster="./assets/tour-poster.webp" aria-labelledby="titulo-tour-unidade">
        <source src="./assets/tour.mp4" type="video/mp4">
        <track kind="captions" src="./assets/tour-pt-BR.vtt" srclang="pt-BR" label="Português">
        <a href="./assets/tour.mp4">Abrir o vídeo</a>
      </video>
    </div>
  </section>`;
}

function unitPage(slug) {
  const unit = units.find((item) => item.slug === slug);
  if (!unit) return unitsPage();

  const { address, contact, facilities, hours, hoursNote, wellhub } = unit;
  const isOpen = unit.status === "open";
  const enroll = action(isOpen ? "Ver planos e matrícula" : "Ver planos da rede", planSelectionHref(slug), isOpen);
  const directions = address.mapEmbed
    ? action("Como chegar", mapHref(unit, true), false, { name: "click_directions", unit: slug })
    : "";
  const instagram = isOpen ? "" : action(...contact, true);
  const trail = action("Ver todas as unidades", route("unidades"));
  const nearby = isOpen ? null : units.find(item => item.citySlug === unit.citySlug && item.status === "open");
  const contactActions = isOpen
    ? action(unit.phoneLabel ? "Ligar " + unit.phoneLabel : contact[0], contact[1])
      + (unit.whatsapp ? action("WhatsApp da unidade", unit.whatsapp, false, { name: "click_whatsapp", unit: slug }) : "")
    : "";

  return renderInsideHero({
    image: unit.heroImage ?? unit.image, alt: unit.alt, credit: unit.railNote,
    position: slug === "parque-10-de-novembro" ? "center 63%" : "center",
    label: unit.location, title: unit.name, description: unit.summary,
    actions: instagram + enroll + directions,
  })
    + section(hours ? "Localização e horários" : "Localização", `<div class="unit-overview unit-info${hours ? "" : " unit-overview--single"}">
        <div>
          <h3>Endereço</h3>
          <address>${address.street}<br>${address.district ? address.district + " · " : ""}${unit.city}, ${unit.state}${address.postalCode ? " · " + address.postalCode : ""}</address>
          ${unitMap(unit)}
          ${contactActions ? `<div class="actions">${contactActions}</div>` : ""}
        </div>
        ${hours ? `<div>
          <h3>Horário de funcionamento</h3>
          <dl class="unit-hours">${hours.map(([day, time]) => `<div><dt>${day}</dt><dd>${time}</dd></div>`).join("")}</dl>
          ${hoursNote ? `<p class="muted">${hoursNote}</p>` : ""}
        </div>` : ""}
    </div>`)
    + (facilities
      ? section("Estrutura e acesso", `<div class="unit-services">
        <ul class="unit-facilities">${facilities.map(item => `<li>${item}</li>`).join("")}</ul>
        <div class="unit-partners">
          <h3>Wellhub e TotalPass</h3>
          <p>${wellhub ? 'Aceita Wellhub. Consulte a ficha para conferir a modalidade de acesso. Para TotalPass, confirme com a unidade.' : 'Confirme com a unidade a disponibilidade de Wellhub e TotalPass.'}</p>
          ${wellhub ? `<a class="text-link" href="${wellhub}">Ver ficha da unidade no Wellhub</a>` : ""}
        </div>
      </div>`)
      : nearby ? section("Explore a IZI em Manaus", `<p>Veja a estrutura e os horários de ${nearby.name}.</p>
        <div class="actions unit-next-actions">${action("Conheça " + nearby.name, route("unidade", nearby.slug))}</div>`) : "")
    + (slug === altoSlug ? altoGallery() : "")
    + section("Planos da rede IZI", `<p>Confira as opções e os benefícios de cada plano. A unidade do checkout é indicada no botão de matrícula.</p>
      <div class="actions unit-next-actions">${action("Comparar planos", planSelectionHref(slug, "comparativo"), true)}${trail}</div>`);
}

export function renderPage(page, param = "", { diagnostics = false } = {}) {
  switch (page) {
    case "planos": return plansPage();
    case "unidades": return unitsPage();
    case "unidade": return unitPage(param);
    case "protocolos": return renderProtocols(param);
    case "eventos": return renderEvents(param);
    case "franquias": return renderFranchises();
    case "legal": return renderLegal(param);
    case "editorial": return renderEditorial();
    case "medicao": return renderMeasurement(diagnostics);
    default: return "";
  }
}
