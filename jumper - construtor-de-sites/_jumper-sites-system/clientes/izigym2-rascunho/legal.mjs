import { renderInsideHero } from './inside-hero.mjs';

const officialSite = 'https://www.izigym.com.br/';

const pages = {
  privacidade: {
    title: 'Política de privacidade',
    intro: 'Veja como funcionam os formulários e o acesso a serviços externos.',
    image: 'alto-gallery.webp',
    actions: '<a class="button button--primary" href="#formularios">Ler a política</a>',
    sections: [
      ['formularios', 'Formulários', `
        <p>Os formulários de interesse e franquia verificam o preenchimento no navegador e limpam os campos após a validação. O site não envia nem guarda o nome, o telefone ou o e-mail informados.</p>
        <p>Para dar continuidade ao atendimento, use os canais da IZI indicados em cada página.</p>`],
      ['navegacao', 'Medição e cookies', `
        <p>Os cookies opcionais e a medição de navegação estão desativados nas páginas públicas deste site. Os serviços externos podem aplicar suas próprias preferências quando acessados.</p>`],
      ['servicos-externos', 'Mapas e outros serviços externos', `
        <p>Nas páginas que oferecem um mapa incorporado, o Google Maps carrega quando você seleciona “Ver mapa”. O Google recebe uma solicitação do navegador para exibir o mapa.</p>
        <p>Links do WhatsApp, Instagram, Google Maps e checkout Pacto abrem serviços externos. Consulte as informações de privacidade dessas plataformas para saber como elas tratam dados.</p>`],
      ['direitos', 'Direitos sobre seus dados', `
        <p>A Lei Geral de Proteção de Dados prevê direitos como acessar e corrigir dados pessoais e revogar o consentimento quando ele for a base do tratamento. Para informações registradas em um serviço externo, consulte o canal de privacidade desse serviço.</p>
        <p><a class="text-link" href="https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm">Consultar a Lei Geral de Proteção de Dados</a></p>`],
    ],
  },
  termos: {
    title: 'Termos de uso',
    intro: 'Entenda o funcionamento das páginas, dos formulários e dos links de matrícula da IZI Gym.',
    image: 'banner-termos.webp',
    actions: '<a class="button button--primary" href="#uso-do-site">Ler os termos</a>',
    sections: [
      ['uso-do-site', 'Uso do site', `
        <p>O site apresenta as unidades, os planos e as propostas de eventos e protocolos da IZI Gym. Consulte a unidade ou os canais da IZI para confirmar informações de participação e disponibilidade.</p>
        <p>Os formulários verificam o preenchimento no navegador. Essa validação não confirma inscrição, reserva de vaga, cobrança ou matrícula.</p>`],
      ['matricula', 'Matrícula e atendimento', `
        <p>Os botões dos planos IZI ONE e IZI PRIME abrem a plataforma de matrícula Pacto de Alto de Pinheiros. O IZI GO é consultado pelo WhatsApp. Confira a unidade, o plano, os valores e as condições apresentados no canal que você usar.</p>
        <p>Para consultar as condições de ofertas, acesse <a href="./regulamentos.html">Regulamentos de campanha</a>.</p>`],
      ['plataformas-externas', 'Plataformas externas', `
        <p>O checkout, o WhatsApp, o Instagram e os mapas seguem os termos da plataforma acessada. Confira a <a href="./privacidade.html">Política de privacidade</a> para entender como o site abre ou carrega esses serviços.</p>`],
    ],
  },
  regulamentos: {
    title: 'Regulamentos de campanha',
    intro: 'Saiba onde consultar as condições das ofertas e o que conferir antes de contratar.',
    image: 'banner-regulamentos.webp',
    actions: `<a class="button button--primary" href="${officialSite}#planos">Consultar ofertas da IZI</a> <a class="button button--outline" href="./planos.html">Conhecer os planos</a>`,
    sections: [
      ['consultar-oferta', 'Onde consultar uma oferta', `
        <p>Veja a oferta divulgada nos <a href="${officialSite}#planos">canais da IZI Gym</a> e confira as condições apresentadas na contratação. Quando a campanha tem um regulamento próprio, consulte o material que acompanha a oferta.</p>`],
      ['unidades-e-planos', 'Unidades e planos', `
        <p>Antes de contratar, confira a unidade e o plano na plataforma de matrícula, além de eventuais condições de participação ou uso de cupom. Os botões do ONE e do PRIME abrem a plataforma de Alto de Pinheiros.</p>`],
      ['preco-e-vigencia', 'Preço, prazo e renovação', `
        <p>Confira a data final da oferta, o valor promocional e as cobranças posteriores. Verifique também a existência de fidelidade e as condições de cancelamento antes de prosseguir.</p>`],
    ],
  },
};

export function renderLegal(slug) {
  if (!Object.hasOwn(pages, slug)) return '';
  const { title, intro, image, actions, sections } = pages[slug];
  return `${renderInsideHero({ image, label: 'Informações da IZI', title, description: intro, actions, compact: true })}
  <div class="section">
    <div class="shell legal-guide">
      <nav class="legal-guide-nav" aria-label="Nesta página">
        <h2>Nesta página</h2>
        <ul>${sections.map(([id, heading]) => `<li><a class="text-link" href="#${id}">${heading}</a></li>`).join('')}</ul>
      </nav>
      <div class="legal-guide-content">
        ${sections.map(([id, heading, content]) => `<section class="legal-guide-topic" id="${id}" aria-labelledby="${id}-titulo">
          <h2 id="${id}-titulo">${heading}</h2>
          ${content}
        </section>`).join('')}
        <nav class="legal-guide-related" aria-label="Outras informações da IZI">
          ${Object.entries(pages).filter(([other]) => other !== slug).map(([other, page]) => `<a class="text-link" href="./${other}.html">${page.title}</a>`).join('')}
        </nav>
      </div>
    </div>
  </div>`;
}
