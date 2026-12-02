import { units } from './units.mjs';

export const siteOrigin = 'https://www.izigym.com.br';

const specs = [
  ['home', '', 'index.html', '/', 'IZI Gym | Academias em São Paulo e Manaus', 'Conheça a IZI Gym, encontre uma academia em São Paulo ou Manaus e compare opções de musculação, cardio e aulas coletivas.'],
  ['planos', '', 'planos.html', '/planos/', 'Planos ONE, PRIME e GO | IZI Gym', 'Compare os planos IZI ONE, PRIME e GO, veja os benefícios e escolha a unidade de seu interesse.'],
  ['unidades', '', 'unidades.html', '/unidades/', 'Unidades em São Paulo e Manaus | IZI Gym', 'Encontre as unidades da IZI Gym em São Paulo e Manaus. Consulte endereços, horários de funcionamento, contatos e rotas.'],
  ...units.map(unit => [
    'unidade', unit.slug, `unidade-${unit.slug}.html`, `/unidades/${unit.slug}/`,
    `${unit.name}, ${unit.city} | IZI Gym`, unit.summary,
  ]),
  ['protocolos', '', 'protocolos.html', '/protocolos/', 'Protocolos de treino | IZI Gym', 'Conheça as propostas de treino IZI Longevidade e IZI GLP-1 Training para diferentes momentos da rotina.'],
  ['protocolos', 'longevidade', 'protocolo-longevidade.html', '/protocolos/longevidade/', 'IZI Longevidade | IZI Gym', 'Conheça a proposta IZI Longevidade, voltada a pessoas de 40, 50 e 60 anos ou mais que querem começar ou retomar o treino.'],
  ['protocolos', 'glp-1', 'protocolo-glp-1.html', '/protocolos/glp-1/', 'IZI GLP-1 Training | IZI Gym', 'Conheça a proposta de treino da IZI para alunos em acompanhamento de saúde e saiba como conversar com a equipe.'],
  ['eventos', '', 'eventos.html', '/eventos/', 'Agenda de eventos | IZI Gym', 'Conheça o IZI Move e o IZI Run e acompanhe a agenda de encontros para treinar e correr em comunidade.'],
  ['eventos', 'izi-move', 'evento-izi-move.html', '/eventos/izi-move/', 'IZI Move | IZI Gym', 'Conheça o IZI Move, encontro da IZI Gym para treinar em grupo, e acompanhe as informações da próxima edição.'],
  ['eventos', 'izi-run', 'evento-izi-run.html', '/eventos/izi-run/', 'IZI Run | IZI Gym', 'Conheça o IZI Run, encontro de corrida em comunidade, e acompanhe a agenda da IZI Gym.'],
  ['franquias', '', 'franquias.html', '/franquias/', 'Seja franqueado | IZI Gym', 'Conheça o modelo de franquia da IZI Gym e saiba como apresentar seu projeto à equipe de expansão.'],
  ['legal', 'privacidade', 'privacidade.html', '/privacidade/', 'Política de privacidade | IZI Gym', 'Veja como a IZI Gym trata dados de contato, formulários e serviços externos.', false],
  ['legal', 'termos', 'termos.html', '/termos/', 'Termos de uso | IZI Gym', 'Entenda o funcionamento das páginas, formulários e links de matrícula da IZI Gym.', false],
  ['legal', 'regulamentos', 'regulamentos.html', '/regulamentos/', 'Regulamentos de campanha | IZI Gym', 'Saiba onde consultar as condições das ofertas da IZI Gym antes de contratar.', false],
  ['editorial', '', 'editorial.html', '/editorial/', 'Painel editorial | IZI Gym', 'Gestão de conteúdo da IZI Gym.', false],
  ['medicao', '', 'medicao-teste.html', '/medicao-teste/', 'Medição de teste | IZI Gym', 'Simulador local da medição de interações da IZI Gym.', false],
];

export const routes = specs.map(([page, slug, legacyFile, path, title, description, sitemap = true]) => ({
  page, slug, legacyFile, path, title, description, sitemap,
}));

export const notFoundRoute = {
  page: '404',
  slug: '',
  path: '/404.html',
  title: 'Página não encontrada | IZI Gym',
  description: 'Volte à página inicial da IZI Gym ou encontre os planos e unidades.',
};

const byFile = new Map(routes.map(route => [route.legacyFile, route]));
const routeKey = (page, slug) => slug ? `${page}:${slug}` : page;
const byKey = new Map(routes.map(route => [routeKey(route.page, route.slug), route]));

export function siteRoot(path) {
  const depth = path.split('/').length - 2;
  return depth ? '../'.repeat(depth) : './';
}

export function rewriteLinks(html, path, root = siteRoot(path)) {
  return html
    .replace(/\b(href|src|poster)="(\.\/[^"]+|\?pagina=[^"]+)"/g, (attribute, key, value) => {
      if (value.startsWith('?pagina=')) {
        const params = new URLSearchParams(value.replaceAll('&amp;', '&'));
        const route = byKey.get(routeKey(params.get('pagina'), params.get('slug')));
        if (!route) throw new Error(`Rota interna inexistente: ${value}`);
        return `${key}="${root}${route.path.slice(1)}"`;
      }

      const relative = value.slice(2);
      const splitAt = relative.search(/[?#]/);
      const file = splitAt === -1 ? relative : relative.slice(0, splitAt);
      const route = byFile.get(file);
      if (!route) return `${key}="${root}${relative}"`;
      const suffix = splitAt === -1 ? '' : relative.slice(splitAt);
      return `${key}="${root}${route.path.slice(1)}${suffix}"`;
    })
    .replace(/\bdata-site-root="[^"]*"/, `data-site-root="${root}"`)
    .replace(/\b(srcset|imagesrcset)="([^"]+)"/g, (_, key, value) =>
      `${key}="${value.replace(/(^|,\s*)\.\//g, '$1' + root)}"`);
}

export function redirectManifest(includedRoutes = routes) {
  const paths = Object.fromEntries(includedRoutes.flatMap(route => {
    const aliases = [`/${route.legacyFile}`];
    if (route.path !== '/') aliases.push(route.path.slice(0, -1), route.path + 'index.html');
    return aliases.map(alias => [alias, route.path]);
  }));
  const queries = Object.fromEntries(
    includedRoutes.map(route => [routeKey(route.page, route.slug), route.path]),
  );
  return { status: 301, paths, queries };
}
