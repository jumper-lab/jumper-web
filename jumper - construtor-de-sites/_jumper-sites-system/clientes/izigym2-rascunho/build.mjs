import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { home } from './home.mjs';
import { actionIcon } from './icons.mjs';
import { renderPage } from './pages.mjs';
import { planSelectionHref } from './plans.mjs';
import { renderCookieConsent } from './measurement.mjs';
import { altoSlug, networkWhatsApp, units } from './units.mjs';
import { notFoundRoute, redirectManifest, rewriteLinks, routes, siteRoot } from './routes.mjs';
import { renderSeo, renderSitemap } from './seo.mjs';
import { renderInsideHero } from './inside-hero.mjs';

const forDev = process.argv.includes('--dev-package');
const diagnostics = !forDev && process.argv.includes('--diagnostics');
const previewOrigin = forDev ? 'https://site.jumper.dev.br/izigym2' : '';
const includedRoutes = routes.filter(route => !forDev || !['editorial', 'medicao'].includes(route.page));
const introMark = (await readFile(new URL('./assets/logo-footer.svg', import.meta.url), 'utf8')).trim();
const introScript = `(() => {
    if (location.hash || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
    try {
      const key = 'izi-gym:brand-intro';
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      return;
    }

    const root = document.documentElement;
    const listeners = new AbortController();
    function dismissIntro() {
      root.removeAttribute('data-brand-intro');
      listeners.abort();
    }
    root.setAttribute('data-brand-intro', '');
    const options = { capture: true, passive: true, signal: listeners.signal };
    for (const type of ['pointerdown', 'keydown', 'wheel', 'pagehide']) {
      addEventListener(type, dismissIntro, options);
    }
    addEventListener('animationend', event => {
      if (event.animationName === 'izi-intro-exit') dismissIntro();
    }, { signal: listeners.signal });
  })();`;

const navigation = [
  ['home', './index.html', 'Home'],
  ['planos', './planos.html', 'Planos'],
  ['unidades', './unidades.html', 'Unidades'],
  ['protocolos', './protocolos.html', 'Protocolos'],
  ['eventos', './eventos.html', 'Eventos'],
  ['franquias', './franquias.html', 'Seja franqueado'],
];

function navLink([name, href, title], active, unitSlug) {
  const destination = name === 'planos' && unitSlug ? planSelectionHref(unitSlug) : href;
  const carryUnit = name === 'home' || name === 'planos' ? ' data-plan-link' : '';
  return `<a href="${destination}"${carryUnit}${active === name ? ' aria-current="page"' : ''}>${title}</a>`;
}

function document(route, content, heroImage) {
  const { page, slug, path } = route;
  const active = page === 'unidade' ? 'unidades' : page;
  const unitSlug = page === 'unidade' ? slug : '';
  const unit = unitSlug ? units.find(item => item.slug === unitSlug) : null;
  const unitContext = unitSlug ? ` data-unit-page="${unitSlug}"` : '';
  const unitSlugs = units.map(item => item.slug).join(' ');
  const whatsapp = unit?.whatsapp ?? networkWhatsApp;
  const whatsappLabel = unit ? `WhatsApp de ${unit.whatsapp ? unit.name : 'Alto de Pinheiros'}` : 'WhatsApp';
  const whatsappEvent = `data-test-event="click_whatsapp" data-unit="${unit?.whatsapp ? unitSlug : altoSlug}"${unitSlug ? ` data-interest-unit="${unitSlug}"` : ''}`;
  const program = page === 'protocolos' || page === 'eventos' ? slug : '';
  const localTool = page === 'editorial' || page === 'medicao';
  const showDiagnostics = diagnostics && page === 'medicao';
  const navLinks = navigation.map(item => navLink(item, active, unitSlug)).join('');
  const enroll = page === 'home' ? '#planos' : page === 'planos' ? '#lista-planos' : planSelectionHref(unitSlug);
  const logo = '<img src="./assets/logo-orange.png" width="127" height="91" alt="IZI Gym">';
  const heroLogo = page === 'home'
    ? '<span class="brand-on-photo" aria-hidden="true"></span>'
    : '';
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script>${introScript}</script>
  ${renderSeo(route, unit, { heroImage, previewOrigin })}
  <meta name="theme-color" content="#f3ebdf">
  <link rel="icon" type="image/png" sizes="512x512" href="./assets/favicon-izi.png">
  <link rel="apple-touch-icon" href="./assets/favicon-izi.png">
  <link rel="stylesheet" href="./styles.css">
  <link rel="stylesheet" href="./experience.css">
  <link rel="stylesheet" href="./inside-layout.css">
  ${['protocolos', 'eventos', 'legal'].includes(page) ? '<link rel="stylesheet" href="./program-layout.css">' : ''}
  ${page === 'franquias' ? '<link rel="stylesheet" href="./franchises.css">' : ''}
  ${page === 'editorial' ? '<link rel="stylesheet" href="./editorial.css">\n  <script src="./editorial.js" defer></script>' : ''}
  <link rel="stylesheet" href="./accessibility.css">
  ${showDiagnostics ? '<link rel="stylesheet" href="./measurement.css">\n  <script src="./measurement.js" defer></script>' : ''}
  <script src="./site.js" defer></script>
  <script src="./experience.js" defer></script>
  <script src="./scroll-motion.js" defer></script>
</head>
<body class="${page === 'home' ? 'page-home' : 'page-inner'}" data-site-root="${siteRoot(path)}" data-plan-units="${unitSlugs}"${unitContext}${program ? ` data-test-program="${program}"` : ''}>
  <div class="site-intro" aria-hidden="true">${introMark}</div>
  <a class="skip" href="#conteudo">Ir para o conteúdo</a>
  <header class="site-header${page === 'home' ? ' site-header--photo' : ''}">
    <div class="shell header-inner">
      <nav class="main-nav" aria-label="Navegação principal">${navLinks}</nav>
      <a class="brand" href="./index.html" data-plan-link aria-label="IZI Gym, início">${logo}${heroLogo}</a>
      <a class="button button--primary header-cta" href="${enroll}">Matricule-se</a>
      <details class="mobile-menu">
        <summary class="button menu-toggle" aria-controls="navegacao-mobile">
          <span class="menu-glyph" aria-hidden="true"></span>
          <span class="menu-open-label">Menu</span><span class="menu-close-label">Fechar</span>
        </summary>
        <nav class="mobile-nav" id="navegacao-mobile" aria-label="Navegação principal">${navLinks}</nav>
      </details>
    </div>
  </header>
  ${content}
  <footer class="site-footer" id="rodape" data-scroll-scene="footer">
    <span id="contato" class="fragment-alias" aria-hidden="true"></span>
    <div class="shell footer-main">
      <div class="footer-social">
        <p class="eyebrow">Instagram</p>
        <a class="footer-handle" href="https://www.instagram.com/izigym.brasil/">@izigym.brasil ${actionIcon('instagram')}</a>
      </div>
      <nav class="footer-links" aria-label="Explore a IZI">
        <p class="eyebrow">Explore</p>
        ${navigation.slice(1).map(item => navLink(item, '', unitSlug)).join('')}
      </nav>
      <nav class="footer-links" aria-label="Atendimento">
        <p class="eyebrow">Atendimento</p>
        <a href="${whatsapp}" ${whatsappEvent}>${whatsappLabel}</a>
        <a href="./unidades.html">Horários e contatos<br>por unidade</a>
      </nav>
      <a class="footer-back" href="#conteudo">Voltar ao topo <span>${actionIcon('top')}</span></a>
    </div>
    <div class="shell footer-signature" aria-hidden="true">
      <div class="footer-mark">
        <img src="./assets/logo-footer.svg" width="215" height="152" alt="" loading="lazy" decoding="async">
        <span>GYM</span>
      </div>
    </div>
    <div class="shell footer-bottom">
      <small>© IZI Gym</small>
      <nav class="footer-legal" aria-label="Informações legais">
        <a href="./privacidade.html">Privacidade</a>
        <a href="./termos.html">Termos de uso</a>
        <a href="./regulamentos.html">Regulamentos</a>
        ${localTool ? '<a href="./editorial.html">Painel editorial</a><a href="./medicao-teste.html">Medição de teste</a>' : ''}
      </nav>
    </div>
  </footer>
  <div class="page-actions">
    <div class="mobile-enrollment">
      <a class="button button--primary" href="${enroll}">Matricule-se ${actionIcon('membership')}</a>
    </div>
    <a class="button contact-float" href="${whatsapp}" ${whatsappEvent} aria-label="${unit ? whatsappLabel : 'Fale com a IZI no WhatsApp'}" title="${whatsappLabel}">
      <img class="contact-glyph" src="./assets/whatsapp-izi.png" width="159" height="159" alt="">
    </a>
  </div>
  ${showDiagnostics ? renderCookieConsent() : ''}
</body>
</html>`;
}

const distName = forDev ? 'dist-dev' : 'dist';
const dist = new URL(`./${distName}/`, import.meta.url);
await rm(dist, { recursive: true, force: true });
await mkdir(dist);
const staticFiles = ['assets', 'styles.css', 'experience.css', 'inside-layout.css', 'program-layout.css', 'franchises.css', 'site.js', 'experience.js', 'scroll-motion.js', 'accessibility.css'];
if (!forDev) staticFiles.push('editorial.css', 'editorial.js');
if (diagnostics) staticFiles.push('measurement.css', 'measurement.js');
await Promise.all(staticFiles.map(path => cp(new URL(path, import.meta.url), new URL(path, dist), { recursive: true })));

const heroImages = new Set();

function documentWithUniqueHero(route, content) {
  const heroImage = route.page === 'home' ? 'hero.webp' : content.match(/data-hero-image="([^"]+)"/)?.[1];
  if (!heroImage || heroImages.has(heroImage)) throw new Error(`Banner ausente ou repetido em ${route.path}: ${heroImage ?? 'nenhum'}`);
  heroImages.add(heroImage);
  return document(route, content, heroImage);
}

for (const route of includedRoutes) {
  const { page, slug, path } = route;
  const content = page === 'home' ? home : `<main id="conteudo" tabindex="-1">${renderPage(page, slug, { diagnostics })}</main>`;
  const directory = new URL('.' + path, dist);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('index.html', directory), rewriteLinks(documentWithUniqueHero(route, content), path));
}

const notFound = `<main id="conteudo" tabindex="-1">${renderInsideHero({
  image: 'banner-nao-encontrada.webp', compact: true, label: 'IZI Gym',
  title: 'Página não encontrada',
  description: 'Encontre as informações da rede pelo início, pelos planos ou pelas unidades.',
  actions: '<a class="button button--primary" href="./index.html">Voltar ao início</a>'
    + '<a class="button button--outline" href="./planos.html">Ver planos</a>'
    + '<a class="button button--outline" href="./unidades.html">Ver unidades</a>',
})}</main>`;
await Promise.all([
  writeFile(new URL('404.html', dist), rewriteLinks(documentWithUniqueHero(notFoundRoute, notFound), notFoundRoute.path, forDev ? '/izigym2/' : undefined)),
  writeFile(new URL('sitemap.xml', dist), renderSitemap(includedRoutes)),
  writeFile(new URL('robots.txt', dist), 'User-agent: *\nDisallow:\n'),
  writeFile(new URL('redirects.json', dist), JSON.stringify(redirectManifest(includedRoutes), null, 2) + '\n'),
]);
console.log(`IZI Gym: ${includedRoutes.length} rotas canônicas, página 404, sitemap e redirecionamentos em ${distName}/.`);
