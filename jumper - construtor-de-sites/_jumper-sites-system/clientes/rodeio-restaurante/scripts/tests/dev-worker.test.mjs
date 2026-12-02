import assert from 'node:assert/strict';
import { test } from 'node:test';
import devWorker, { developmentSlugs, isDevelopmentRequest, isPreviewAsset } from '../../cloudflare/dev-worker.mjs';

test('somente os nove caminhos de desenvolvimento registrados são permitidos', () => {
  assert.equal(developmentSlugs.length, 9);
  for (const slug of developmentSlugs) {
    assert.equal(isDevelopmentRequest(new URL(`https://site.jumper.dev.br/${slug}/`)), true);
    assert.equal(isDevelopmentRequest(new URL(`https://site.jumper.dev.br/${slug}/assets/file.js`)), true);
  }
  for (const url of [
    'https://site.jumper.dev.br/',
    'https://site.jumper.dev.br/briefing/',
    'https://site.jumper.dev.br/briefing/api/briefings',
    'https://site.jumper.dev.br/__dev/hub/',
    'https://site.jumper.dev.br/__dev/briefing/',
    'https://site.jumper.dev.br/api/izigym/leads',
    'https://site.jumper.dev.br/__jumper/system-status',
    'https://site.jumper.dev.br/_official/izigym/index.html',
    'https://www.izigym.com.br/',
    'https://cerrocora.izigym.com.br/',
  ]) assert.equal(isDevelopmentRequest(new URL(url)), false, url);
});

test('Pão de Queijo: quatro páginas e assets públicos, sem capturar domínio oficial ou slug vizinho', async () => {
  const prefix = '/pao-de-queijo-haddock-lobo/';
  for (const route of ['', 'sobre/', 'lojas/', 'menu/', '_astro/site.js', 'images/hero.webp']) {
    const url = `https://site.jumper.dev.br${prefix}${route}`;
    let fetched;
    const response = await devWorker.fetch(new Request(url), {
      ASSETS: { fetch: async (request) => { fetched = request.url; return new Response('preview', { headers: { 'Content-Type': route.endsWith('.js') ? 'text/javascript' : 'text/html' } }); } },
    });
    assert.equal(fetched, url);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('X-Jumper-Worker'), 'jumper-hoster-dev');
    assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
    assert.equal(await response.text(), 'preview');
  }
  for (const url of [
    'https://paodequeijohaddocklobo.com.br/',
    'https://site.jumper.dev.br/pao-de-queijo-haddock-lobo-v2/',
    'https://site.jumper.dev.br/briefing/',
  ]) {
    assert.equal(isDevelopmentRequest(new URL(url)), false);
    assert.equal((await devWorker.fetch(new Request(url), {})).status, 404);
  }
});

test('responde 404 fora dos caminhos dev antes de acessar qualquer binding', async () => {
  const response = await devWorker.fetch(new Request('https://www.izigym.com.br/'), {});
  assert.equal(response.status, 404);
});

test('host de prévia permanece fechado sem aplicação Access configurada', async () => {
  const assets = { fetch: async () => { throw new Error('assets não deveriam ser lidos'); } };
  for (const path of ['/', '/briefing/', '/__jumper/system-status']) {
    const response = await devWorker.fetch(new Request(`https://site-dev.jumper.dev.br${path}`), { ASSETS: assets });
    assert.equal(response.status, 404, path);
  }
});

test('prévia interna não inclui o formulário público', () => {
  assert.equal(isPreviewAsset('/'), false);
  assert.equal(isPreviewAsset('/index.html'), false);
  assert.equal(isPreviewAsset('/briefing/'), false);
  assert.equal(isPreviewAsset('/briefing/api/briefings'), false);
});

test('marca uma resposta dev sem mudar seu corpo', async () => {
  const request = new Request('https://site.jumper.dev.br/rodeio/');
  const response = await devWorker.fetch(request, {
    ASSETS: { fetch: async () => new Response('cópia publicada', { headers: { 'Content-Type': 'text/html' } }) },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('X-Jumper-Worker'), 'jumper-hoster-dev');
  assert.equal(await response.text(), 'cópia publicada');
});

const iziOrigin = 'https://site.jumper.dev.br';
const iziPrefix = '/izigym2';
const redirectManifest = {
  paths: { '/planos.html': '/planos/', '/planos': '/planos/', '/index.html': '/' },
  queries: { 'unidade:alto-de-pinheiros': '/unidades/alto-de-pinheiros/', home: '/' },
};

function iziAssets(calls = []) {
  return { ASSETS: { fetch: async request => {
    const pathname = new URL(request.url).pathname;
    calls.push(pathname);
    if (pathname === `${iziPrefix}/redirects.json`) return Response.json(redirectManifest);
    if (pathname === `${iziPrefix}/assets/site.js`) {
      return new Response('asset', { headers: { 'Content-Type': 'text/javascript', 'Cache-Control': 'max-age=60' } });
    }
    const found = pathname === `${iziPrefix}/unidades/alto-de-pinheiros/`;
    return new Response(found ? 'página da unidade' : '404 da IZI', {
      status: found ? 200 : 404, headers: { 'Content-Type': 'text/html' },
    });
  } } };
}

test('IZI desenvolvimento2 serve subrotas, assets e 404 sob o mesmo prefixo', async () => {
  for (const [path, status, body] of [
    ['/unidades/alto-de-pinheiros/', 200, 'página da unidade'],
    ['/unidades/inexistente/', 404, '404 da IZI'],
    ['/assets/site.js', 200, 'asset'],
  ]) {
    const calls = [];
    const url = `${iziOrigin}${iziPrefix}${path}`;
    const response = await devWorker.fetch(new Request(url), iziAssets(calls));
    assert.deepEqual(calls, [iziPrefix + path]);
    assert.equal(response.status, status);
    assert.equal(response.headers.get('X-Jumper-Worker'), 'jumper-hoster-dev');
    assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
    assert.equal(response.headers.get('Cache-Control'), path.endsWith('.js') ? 'max-age=60' : 'no-store, max-age=0, no-transform');
    assert.equal(await response.text(), body);
  }
  assert.equal(isDevelopmentRequest(new URL(`${iziOrigin}/izigym20/`)), false);
  assert.equal(isDevelopmentRequest(new URL(`${iziOrigin}/izigym2`)), false);
});

test('IZI desenvolvimento2 redireciona aliases por 301 e preserva parâmetros de campanha', async () => {
  for (const [source, destination] of [
    ['/planos.html?utm_source=qa', '/planos/?utm_source=qa'],
    ['/planos?unidade=alto-de-pinheiros', '/planos/?unidade=alto-de-pinheiros'],
    ['/index.html', '/'],
    ['/?pagina=home&utm_source=qa', '/?utm_source=qa'],
    ['/?pagina=unidade&slug=alto-de-pinheiros&utm_source=qa', '/unidades/alto-de-pinheiros/?utm_source=qa'],
  ]) {
    const calls = [];
    const request = new Request(`${iziOrigin}${iziPrefix}${source}`, { method: 'HEAD' });
    const response = await devWorker.fetch(request, iziAssets(calls));
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('Location'), iziOrigin + iziPrefix + destination);
    assert.equal(response.headers.get('X-Robots-Tag'), 'noindex, nofollow');
    assert.deepEqual(calls, [iziPrefix + '/redirects.json']);
  }
});

test('IZI desenvolvimento2 verifica senha antes de ler aliases ou conteúdo', async () => {
  const calls = [];
  const url = `${iziOrigin}${iziPrefix}/planos.html`;
  const response = await devWorker.fetch(new Request(url), {
    ...iziAssets(calls), HOSTER_DEV_PASSWORD_IZIGYM2: 'segredo-de-teste-apenas',
  });
  assert.equal(response.status, 401);
  assert.deepEqual(calls, []);
});
