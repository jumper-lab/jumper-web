import { renderInsideHero } from './inside-hero.mjs';
import { imageAttributes } from './media.mjs';

const franchiseSite = 'https://franquias.izigym.com.br/';

const support = [
  ['Arquitetura e design', 'Ambientes, arquitetura e identidade visual desenvolvidos para a experiência de treino da IZI.'],
  ['Equipamentos e tecnologia', 'Equipamentos Technogym e ferramentas integradas para acompanhar a gestão da unidade.'],
  ['Suporte à operação', 'Processos estruturados e acompanhamento técnico e operacional em diferentes etapas do negócio.'],
  ['Suporte de marketing', 'Estratégias e ferramentas para apoiar a atração de alunos na região.'],
];

const costs = [
  ['Taxa de franquia', 'R$ 90 mil'],
  ['Royalties', '6%'],
  ['Fundo de marketing', '2%'],
];

const scenarios = [
  ['Receita anual', 'R$ 3,6 a 4,3 milhões'],
  ['Margem EBITDA', '45% a 55%'],
  ['Prazo de retorno', '20 a 38 meses'],
  ['Taxa interna de retorno', '25,6% a 71,6%'],
];

function metrics(entries) {
  return entries.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('');
}

function field(id, name, type, label, hint = '') {
  const control = `franchise-${id}`;
  return `<div class="field">
    <label for="${control}">${label}</label>
    <input id="${control}" name="${name}" type="${type}" required aria-describedby="${hint ? control + '-hint ' : ''}${control}-error">
    ${hint ? `<small class="field-hint" id="${control}-hint">${hint}</small>` : ''}
    <small id="${control}-error" class="field-error" hidden></small>
  </div>`;
}

function franchiseForm() {
  return `<form class="local-form franchise-form" method="dialog" autocomplete="off" novalidate
      data-local-form data-test-form="franquia" data-success-message="Preenchimento validado. Abra o cadastro oficial para enviar seu interesse."
      data-failure-message="Não foi possível concluir a validação. Seus campos continuam preenchidos. Tente novamente."
      aria-describedby="franchise-notice">
    <p id="franchise-notice">A validação acontece neste navegador. Use o cadastro oficial para enviar seu interesse à equipe de expansão. <a class="text-link" href="./privacidade.html">Política de privacidade</a>.</p>
    <fieldset data-form-fields disabled>
      <legend class="sr-only">Dados para conhecer a franquia IZI Gym</legend>
      <div class="form-grid">
        ${field('name', 'nome', 'text', 'Nome')}
        ${field('email', 'email', 'email', 'E-mail')}
        ${field('phone', 'telefone', 'tel', 'WhatsApp', 'Inclua o DDD.')}
        ${field('city', 'cidade', 'text', 'Cidade e estado onde pretende investir', 'Por exemplo, São Paulo · SP.')}
        <div class="field franchise-capital">
          <label for="franchise-capital">Você possui capital a partir de R$ 1,5 milhão para o investimento?</label>
          <select id="franchise-capital" name="capital" required aria-describedby="franchise-capital-error">
            <option value="">Selecione uma opção</option>
            <option value="sim">Sim</option>
            <option value="com-socios">Estou avaliando com sócios</option>
            <option value="em-estruturacao">Ainda estou estruturando o investimento</option>
          </select>
          <small class="field-error" id="franchise-capital-error" hidden></small>
        </div>
        <div class="field field--confirmation franchise-channel">
          <input id="franchise-whatsapp-opt-in" name="aceita_whatsapp" type="checkbox">
          <label for="franchise-whatsapp-opt-in">Aceito receber comunicação pelo WhatsApp</label>
        </div>
      </div>
      <button class="button button--outline" type="submit">Validar preenchimento</button>
    </fieldset>
    <p class="form-result" data-form-result role="status"></p>
  </form>`;
}

export function renderFranchises() {
  return `<div class="franchise-page">
    ${renderInsideHero({
      image: 'banner-franquias.webp', position: 'center 50%', credit: 'Imagem institucional',
      label: 'Franquias IZI Gym',
      title: 'Leve a IZI à sua cidade.',
      description: 'Um modelo de academia que reúne design, tecnologia e bem-estar para quem quer empreender no mercado fitness.',
      actions: '<a class="button button--light" href="#interesse">Quero conhecer a franquia</a><a class="button button--outline" href="#investimento">Ver investimento</a>',
    })}
    <section class="section franchise-overview" id="modelo" aria-labelledby="franchise-model-title">
      <div class="shell franchise-overview-layout">
        <div class="franchise-overview-copy">
          <p class="eyebrow">O modelo IZI</p>
          <h2 id="franchise-model-title">Uma academia pensada para crescer.</h2>
          <p>A IZI combina espaços de musculação, cardio e aulas coletivas com uma proposta que valoriza conforto, tecnologia e comunidade. O modelo de franquia reúne a estrutura para implantação e o suporte para operar a unidade.</p>
          <a class="text-link" href="#apoio">Ver o suporte à operação</a>
        </div>
        <figure class="franchise-overview-photo">
          <img ${imageAttributes('alto.webp', '(max-width: 760px) 94vw, 46vw')} alt="Área de treino da IZI Gym em Alto de Pinheiros" loading="lazy" decoding="async">
        </figure>
      </div>
    </section>
    <section class="section franchise-finance" id="investimento" aria-labelledby="franchise-investment-title">
      <div class="shell franchise-finance-layout">
        <div class="franchise-investment">
          <p class="eyebrow">Investimento inicial</p>
          <h2 id="franchise-investment-title">A partir de <span>R$ 1,5 milhão</span></h2>
          <p>Implantação completa de uma unidade.</p>
          <dl class="franchise-metrics franchise-costs">${metrics(costs)}</dl>
        </div>
        <div class="franchise-scenarios">
          <h3>Indicadores dos cenários comerciais</h3>
          <dl class="franchise-metrics">${metrics(scenarios)}</dl>
          <p class="franchise-source">Cenários apresentados pela IZI Gym. Avalie os valores e as projeções com a equipe de expansão conforme as características da operação. <a class="text-link" href="${franchiseSite}">Consultar informações oficiais</a></p>
        </div>
      </div>
    </section>
    <section class="section franchise-support" id="apoio" aria-labelledby="franchise-support-title">
      <div class="shell">
        <div class="franchise-support-copy">
          <p class="eyebrow">Estrutura e suporte</p>
          <h2 id="franchise-support-title">Apoio para implantar e operar.</h2>
        </div>
        <div class="franchise-support-grid">
          ${support.map(([title, description]) => `<article><h3>${title}</h3><p>${description}</p></article>`).join('')}
        </div>
      </div>
    </section>
    <section class="section franchise-interest" id="interesse" tabindex="-1" aria-labelledby="franchise-interest-title">
      <div class="shell franchise-interest-layout">
        <div class="franchise-interest-copy">
          <p class="eyebrow">Fale com a expansão</p>
          <h2 id="franchise-interest-title">Em qual cidade você quer abrir sua IZI?</h2>
          <p>Converse com a equipe sobre regiões disponíveis, investimento e as próximas etapas da implantação.</p>
          <a class="button button--light" href="${franchiseSite}">Abrir cadastro oficial</a>
        </div>
        <div class="franchise-interest-fields">
          <h3>Dados de interesse</h3>
          ${franchiseForm()}
        </div>
      </div>
    </section>
    <section class="section" aria-labelledby="franchise-faq-title">
      <div class="shell">
        <div class="section-head"><h2 id="franchise-faq-title">Dúvidas sobre a franquia</h2></div>
        <div class="faq">
          <details><summary>Como avaliar a cidade onde quero investir?</summary><p>Informe a cidade e o estado no cadastro oficial para conversar com a equipe de expansão sobre a região.</p></details>
          <details><summary>Onde obtenho os detalhes do investimento?</summary><p>Consulte o <a href="${franchiseSite}">site oficial de franquias</a> e converse com a equipe sobre os custos de implantação e operação para a unidade que você pretende abrir.</p></details>
        </div>
      </div>
    </section>
  </div>`;
}
