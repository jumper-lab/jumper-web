import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateIziRelease } from './validate-izi-release.mjs';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = resolve(projectRoot, '../../../..');
const assetsRoot = join(projectRoot, 'hoster-dist');
const cloudflareAccountId = 'e23efa36a1e09015eebb2b36bdfcf201';
const workerName = 'jumper-hoster';

// These pages are outside the hub. A hub-only deploy must preserve their bodies.
export const protectedPages = [
  ['Pão de Queijo dev', 'https://site.jumper.dev.br/pao-de-queijo-haddock-lobo/', 'pao-de-queijo-haddock-lobo/index.html'],
  ['Rodeio dev', 'https://site.jumper.dev.br/rodeio/', 'rodeio/index.html'],
  ['IZI Gym dev', 'https://site.jumper.dev.br/izigym/', 'izigym/index.html'],
  ['IZI Gym dev 2', 'https://site.jumper.dev.br/izigym2/', 'izigym2/index.html'],
  ['IZI Gym LP v1', 'https://site.jumper.dev.br/izigym-lp/', 'izigym-lp/index.html'],
  ['IZI Gym LP v2', 'https://site.jumper.dev.br/izigym-lp-vilaromana/', 'izigym-lp-vilaromana/index.html'],
  ['Casa Beliê v1', 'https://site.jumper.dev.br/casabelie/', 'casabelie/index.html'],
  ['Casa Beliê v2', 'https://site.jumper.dev.br/casabelie-2/', 'casabelie-2/index.html'],
  ['Casa Beliê v3', 'https://site.jumper.dev.br/casabelie-3/', 'casabelie-3/index.html'],
  ['IZI Gym oficial', 'https://www.izigym.com.br/', '_official/izigym/index.shell'],
  ['Cerro Corá oficial', 'https://cerrocora.izigym.com.br/', 'cerrocora/index.html'],
];

const criticalWorkerFeatures = [
  'cerrocora.izigym.com.br',
  'IZI_LEADS_DB',
  'IZI_LEADS_TEST_DB',
  'JUMPER_BRIEFING_DRAFTS',
  'JUMPER_HUB_OPERATIONS',
  '/api/izigym/leads',
];

const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

export async function compareProtectedPages(readCandidate, fetchLive = fetch, promotion = null) {
  const differences = [];
  for (const [name, url, asset] of protectedPages) {
    let candidate;
    try {
      candidate = await readCandidate(asset);
    } catch {
      differences.push(`${name}: arquivo ausente no pacote (${asset})`);
      continue;
    }
    try {
      const response = await fetchLive(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
      if (response.status !== 200) {
        differences.push(`${name}: resposta publicada HTTP ${response.status}`);
        continue;
      }
      const current = Buffer.from(await response.arrayBuffer());
      const approved = promotion?.pages?.find(page => page.asset === asset);
      if (approved) {
        if (digest(candidate) !== approved.candidateSha256 || !approved.publishedSha256.includes(digest(current))) {
          differences.push(`${name}: pacote ou publicação difere da promoção revisada`);
        }
      } else if (digest(candidate) !== digest(current)) {
        differences.push(`${name}: conteúdo publicado difere do pacote (${digest(current).slice(0, 12)} ≠ ${digest(candidate).slice(0, 12)})`);
      }
    } catch (error) {
      differences.push(`${name}: não foi possível conferir a URL publicada (${error.message})`);
    }
  }
  return differences;
}

function git(...args) {
  return execFileSync('git', args, { cwd: repositoryRoot, encoding: 'utf8' }).trim();
}

function assertGitHubFirst() {
  const branch = git('branch', '--show-current');
  if (branch && branch !== 'main') throw new Error('Deploy permitido somente de main. Faça PR e merge antes.');
  if (git('status', '--porcelain', '--untracked-files=normal')) throw new Error('Há alterações locais rastreadas ou não rastreadas. Use um checkout limpo.');
  const local = git('rev-parse', 'HEAD');
  const remote = git('ls-remote', 'origin', 'refs/heads/main').split(/\s+/)[0];
  if (local !== remote) throw new Error('main local não corresponde ao main atual do GitHub. Atualize o checkout.');
}

async function cloudflareAccountGet(path) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) throw new Error('CLOUDFLARE_API_TOKEN não está configurado no ambiente.');
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${cloudflareAccountId}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`Consulta à Cloudflare falhou (HTTP ${response.status}).`);
  return response;
}

const cloudflareGet = (path) => cloudflareAccountGet(`/workers/scripts/${workerName}${path}`);

export function compareDomains(configured, published) {
  const differences = [];
  for (const domain of published) {
    if (!configured.includes(domain)) differences.push(`Domínio ativo ausente no wrangler.jsonc (${domain})`);
  }
  for (const domain of configured) {
    if (!published.includes(domain)) differences.push(`Domínio novo no wrangler.jsonc exige revisão (${domain})`);
  }
  return differences;
}

async function domainDifferences() {
  const response = await cloudflareAccountGet('/workers/domains');
  const payload = await response.json();
  if (!payload.success || !Array.isArray(payload.result)) throw new Error('Cloudflare não confirmou os domínios do Worker.');
  const published = payload.result.filter((domain) => domain.service === workerName).map((domain) => domain.hostname);
  const config = await readFile(join(projectRoot, 'wrangler.jsonc'), 'utf8');
  const configured = [...config.matchAll(/"pattern"\s*:\s*"([^"]+)"/g)].map((match) => match[1]);
  return compareDomains(configured, published);
}

export async function activeVersion() {
  if (!process.env.CLOUDFLARE_API_TOKEN) {
    const deployments = wranglerJson('deployments', 'list');
    if (!Array.isArray(deployments) || !deployments.length) throw new Error('Wrangler não confirmou o deployment atual.');
    const deployment = deployments.sort((a, b) => a.created_on.localeCompare(b.created_on)).at(-1);
    if (deployment.versions?.length !== 1 || deployment.versions[0].percentage !== 100) {
      throw new Error('O Worker não tem uma única versão ativa a 100%.');
    }
    return { deploymentId: deployment.id, versionId: deployment.versions[0].version_id };
  }
  const payload = await (await cloudflareGet('/deployments')).json();
  if (!payload.success) throw new Error('Cloudflare não confirmou o deployment atual.');
  const deployment = payload.result?.deployments?.[0];
  if (!deployment || deployment.versions?.length !== 1 || deployment.versions[0].percentage !== 100) {
    throw new Error('O Worker não tem uma única versão ativa a 100%.');
  }
  return { deploymentId: deployment.id, versionId: deployment.versions[0].version_id };
}

function wranglerJson(...args) {
  return JSON.parse(execFileSync('npx', ['--no-install', 'wrangler', ...args, '--json'], { cwd: projectRoot, encoding: 'utf8' }));
}

function configuredBindingIds(config) {
  const bindings = [...config.matchAll(/"binding"\s*:\s*"([^"]+)"\s*,\s*"database_name"\s*:\s*"[^"]+"\s*,\s*"database_id"\s*:\s*"([^"]+)"/g)];
  return new Map(bindings.map(([, name, id]) => [name, id]));
}

export function validateBriefingSecrets(bindings, directNotion = false) {
  if (!directNotion) return [];
  return bindings.some(binding => binding.name === 'NOTION_TOKEN' && binding.type === 'secret_text') ? [] : ['Briefing: configure o segredo NOTION_TOKEN na Cloudflare antes de ativar o envio direto ao Notion.'];
}
async function bindingDifferences(versionId, directNotion = false) {
  const version = wranglerJson('versions', 'view', versionId);
  const active = new Map((version.resources?.bindings || []).filter((binding) => binding.type === 'd1').map((binding) => [binding.name, binding.database_id]));
  const config = await readFile(join(projectRoot, 'wrangler.jsonc'), 'utf8');
  const configured = configuredBindingIds(config);
  const activeKv = new Map((version.resources?.bindings || []).filter((binding) => binding.type === 'kv_namespace').map((binding) => [binding.name, binding.namespace_id]));
  const configuredKv = new Map([...config.matchAll(/"binding"\s*:\s*"([^"]+)"\s*,\s*"id"\s*:\s*"([a-f0-9]+)"/g)].map(([, name, id]) => [name, id]));
  return [
    ...validateBriefingSecrets(version.resources?.bindings || [], directNotion),
    ...[...active].flatMap(([name, id]) => configured.get(name) === id ? [] : [`D1: vínculo ativo ${name} (${id}) difere do pacote`]),
    ...[...activeKv].flatMap(([name, id]) => configuredKv.get(name) === id ? [] : [`KV: vínculo ativo ${name} (${id}) difere do pacote`]),
  ];
}

async function liveWorkerFeatures() {
  const form = await (await cloudflareGet('/content/v2')).formData();
  const module = form.get('worker.js');
  if (!module || typeof module.text !== 'function') throw new Error('Cloudflare não retornou o módulo principal do Worker.');
  return module.text();
}

export function validatePromotionScope(promotion, release) {
  const approvedDesign = ['principal-design-mobile-2026-11-18', 'principal-restore-2026-11-18', 'principal-approved-2026-11-18', 'principal-mobile-close-2026-11-18', 'principal-menu-right-2026-11-18', 'principal-mobile-cta-order-2026-11-18', 'principal-faq-pills-2026-11-18', 'principal-close-round-2026-11-18', 'principal-hero-bg-vh-2026-11-18', 'principal-hero-visible-vh-2026-11-18', 'principal-sticky-scroll-2026-11-18', 'principal-hero-center-2026-11-18', 'principal-sticky-after-hero-2026-11-18', 'principal-sticky-slow-fade-2026-11-18', 'principal-gallery-gap-2026-11-18', 'principal-mobile-plan-order-2026-11-18', 'principal-prime-cta-target-2026-11-18', 'principal-sticky-prime-2026-11-18', 'principal-prime-027-2026-11-18', 'principal-prime-period-2026-11-18', 'principal-prime-blackizi-2026-11-30', 'principal-prime-december-2026-11-30', 'principal-home-offer-copy-2026-12-01'].includes(release);
  const primeOffer = release === 'principal-prime-099-2026-11-12';
  const principalCep = release === 'principal-cep-2026-11-09';
  const cerroBlackFriday = ['cerrocora-sem-faixa-banner-2026-12-01', 'cerrocora-condicoes-banner-2026-12-01', 'cerrocora-banner-janeiro-2026-12-01', 'cerrocora-hero-benefit-2026-12-01', 'cerrocora-oferta-dezembro-2026-12-01', 'cerrocora-remove-label-2026-12-01', 'cerrocora-dezembro-2026-12-01', 'cerrocora-black-friday-2026-11-18', 'cerrocora-periodo-2026-11-18'].includes(release);
  const cerroBenefits = release === 'cerrocora-bioimpedancia-2026-11-03';
  const bioimpedance = release === 'principal-bioimpedance-2026-11-03';
  const scheduledIzi = ['izi-official-2026-11-01', 'izi-december-prices-2026-12-01', 'izi-coupon-2027-2026-12-01'].includes(release);
  const developmentCopies = release === 'izi-development-copies-2026-10-29';
  const combinedIzi = release === 'izi-clixx-horarios-2026-10-26';
  const principal = ['principal-tracking-2026-10-13', 'principal-horarios-2026-10-26'].includes(release);
  const expectedScope = cerroBlackFriday ? 'cerrocora-offer' : approvedDesign ? 'principal-design-mobile' : primeOffer ? 'principal-prime-offer' : principalCep ? 'principal-cep' : cerroBenefits ? 'cerrocora-benefits' : bioimpedance ? 'principal-bioimpedance' : scheduledIzi ? 'izi-official' : developmentCopies ? 'izi-development-copies' : combinedIzi ? 'izi-clixx-horarios' : principal ? 'principal' : release === 'izi-franquias-admin-2026-10-08' ? 'izi-franquias-admin' : 'cerrocora';
  const expectedAssets = (cerroBenefits || cerroBlackFriday) ? ['cerrocora/index.html'] : (bioimpedance || principalCep || primeOffer || approvedDesign) ? ['_official/izigym/index.shell'] : scheduledIzi ? ['_official/izigym/index.shell','cerrocora/index.html'] : developmentCopies ? ['izigym-lp-vilaromana/index.html'] : combinedIzi
    ? ['_official/izigym/index.shell', 'cerrocora/index.html', 'izigym-lp-vilaromana/index.html']
    : principal
    ? ['_official/izigym/index.shell', 'izigym-lp-vilaromana/index.html']
    : ['cerrocora/index.html', 'izigym-lp-vilaromana/index.html'];
  const assets = promotion.pages?.map(page => page.asset).sort();
  if (promotion.scope !== expectedScope || JSON.stringify(assets) !== JSON.stringify(expectedAssets)) {
    throw new Error('A promoção deve conter somente as páginas do escopo revisado.');
  }
  for (const page of promotion.pages) {
    if (!/^[a-f0-9]{64}$/.test(page.candidateSha256) || !Array.isArray(page.publishedSha256) || !page.publishedSha256.length || page.publishedSha256.some(hash => !/^[a-f0-9]{64}$/.test(hash))) {
      throw new Error('Promoção sem hashes de origem e destino válidos.');
    }
  }
}

export async function readPromotion(args = []) {
  const flags = args.filter(arg => arg !== '--audit');
  if (!flags.length) return null;
  const releases = {
    '--promote=izi-coupon-2027-2026-12-01': 'izi-coupon-2027-2026-12-01',
    '--promote=cerrocora-sem-faixa-banner-2026-12-01': 'cerrocora-sem-faixa-banner-2026-12-01',
    '--promote=cerrocora-condicoes-banner-2026-12-01': 'cerrocora-condicoes-banner-2026-12-01',
    '--promote=cerrocora-banner-janeiro-2026-12-01': 'cerrocora-banner-janeiro-2026-12-01',
    '--promote=cerrocora-hero-benefit-2026-12-01': 'cerrocora-hero-benefit-2026-12-01',
    '--promote=cerrocora-oferta-dezembro-2026-12-01': 'cerrocora-oferta-dezembro-2026-12-01',
    '--promote=cerrocora-remove-label-2026-12-01': 'cerrocora-remove-label-2026-12-01',
    '--promote=cerrocora-dezembro-2026-12-01': 'cerrocora-dezembro-2026-12-01',
    '--promote=cerrocora-periodo-2026-11-18': 'cerrocora-periodo-2026-11-18',
    '--promote=cerrocora-black-friday-2026-11-18': 'cerrocora-black-friday-2026-11-18',
    '--promote=izi-december-prices-2026-12-01': 'izi-december-prices-2026-12-01',
    '--promote=principal-home-offer-copy-2026-12-01': 'principal-home-offer-copy-2026-12-01',
    '--promote=principal-prime-december-2026-11-30': 'principal-prime-december-2026-11-30',
    '--promote=principal-prime-blackizi-2026-11-30': 'principal-prime-blackizi-2026-11-30',
    '--promote=principal-prime-period-2026-11-18': 'principal-prime-period-2026-11-18',
    '--promote=principal-prime-027-2026-11-18': 'principal-prime-027-2026-11-18',
    '--promote=principal-sticky-prime-2026-11-18': 'principal-sticky-prime-2026-11-18',
    '--promote=principal-prime-cta-target-2026-11-18': 'principal-prime-cta-target-2026-11-18',
    '--promote=principal-mobile-plan-order-2026-11-18': 'principal-mobile-plan-order-2026-11-18',
    '--promote=principal-gallery-gap-2026-11-18': 'principal-gallery-gap-2026-11-18',
    '--promote=principal-sticky-slow-fade-2026-11-18': 'principal-sticky-slow-fade-2026-11-18',
    '--promote=principal-sticky-after-hero-2026-11-18': 'principal-sticky-after-hero-2026-11-18',
    '--promote=principal-hero-center-2026-11-18': 'principal-hero-center-2026-11-18',
    '--promote=principal-sticky-scroll-2026-11-18': 'principal-sticky-scroll-2026-11-18',
    '--promote=principal-hero-visible-vh-2026-11-18': 'principal-hero-visible-vh-2026-11-18',
    '--promote=principal-hero-bg-vh-2026-11-18': 'principal-hero-bg-vh-2026-11-18',
    '--promote=principal-close-round-2026-11-18': 'principal-close-round-2026-11-18',
    '--promote=principal-faq-pills-2026-11-18': 'principal-faq-pills-2026-11-18',
    '--promote=principal-mobile-cta-order-2026-11-18': 'principal-mobile-cta-order-2026-11-18',
    '--promote=principal-menu-right-2026-11-18': 'principal-menu-right-2026-11-18',
    '--promote=principal-mobile-close-2026-11-18': 'principal-mobile-close-2026-11-18',
    '--promote=principal-approved-2026-11-18': 'principal-approved-2026-11-18',
    '--promote=principal-restore-2026-11-18': 'principal-restore-2026-11-18',
    '--promote=principal-design-mobile-2026-11-18': 'principal-design-mobile-2026-11-18',
    '--promote=principal-prime-099-2026-11-12': 'principal-prime-099-2026-11-12',
    '--promote=principal-cep-2026-11-09': 'principal-cep-2026-11-09',
    '--promote=cerrocora-bioimpedancia-2026-11-03': 'cerrocora-bioimpedancia-2026-11-03',
    '--promote=principal-bioimpedance-2026-11-03': 'principal-bioimpedance-2026-11-03',
    '--promote=izi-official-2026-11-01': 'izi-official-2026-11-01',
    '--promote=izi-development-copies-2026-10-29': 'izi-development-copies-2026-10-29',
    '--promote=cerrocora-direct-checkout-2026-10-08': 'cerrocora-direct-checkout-2026-10-08',
    '--promote=izi-franquias-admin-2026-10-08': 'izi-franquias-admin-2026-10-08',
    '--promote=cerrocora-tracking-2026-10-12': 'cerrocora-tracking-2026-10-12',
    '--promote=cerrocora-clixx-form-2026-10-26': 'cerrocora-clixx-form-2026-10-26',
    '--promote=cerrocora-form-close-2026-10-26': 'cerrocora-form-close-2026-10-26',
    '--promote=izi-clixx-horarios-2026-10-26': 'izi-clixx-horarios-2026-10-26',
    '--promote=principal-tracking-2026-10-13': 'principal-tracking-2026-10-13',
    '--promote=principal-horarios-2026-10-26': 'principal-horarios-2026-10-26',
  };
  if (flags.length !== 1 || !releases[flags[0]]) {
    throw new Error('Promoção live desconhecida. Use uma revisão de escopo versionada.');
  }
  const promotion = JSON.parse(await readFile(join(projectRoot, `data/releases/${releases[flags[0]]}.json`), 'utf8'));
  if (['cerrocora-benefits', 'cerrocora-offer'].includes(promotion.scope) && promotion.release !== releases[flags[0]]) throw new Error('Identificador da promoção Cerro Corá difere da revisão.');
  if (promotion.scope === 'izi-franquias-admin') {
    const expected = { binding: 'IZI_FRANCHISE_DB', database_id: '4553bc65-eeb8-4404-aa57-e44692bcc9a3' };
    if (JSON.stringify(promotion.franchiseDatabase) !== JSON.stringify(expected)) throw new Error('Banco de franquias difere do vínculo revisado.');
    const configured = configuredBindingIds(await readFile(join(projectRoot, 'wrangler.jsonc'), 'utf8'));
    if (configured.get(expected.binding) !== expected.database_id) throw new Error('Configuração do D1 de franquias difere do banco revisado.');
  }
  validatePromotionScope(promotion, releases[flags[0]]);
  return promotion;
}

export async function runPreflight({ enforceGit = true, candidateAssets = assetsRoot, promotion = null } = {}) {
  if (enforceGit) assertGitHubFirst();
  if (['izi-official', 'principal-bioimpedance', 'cerrocora-benefits', 'cerrocora-offer', 'principal-cep', 'principal-prime-offer', 'principal-design-mobile'].includes(promotion?.scope)) await validateIziRelease(candidateAssets, promotion);
  const before = await activeVersion();
  const candidateWorker = await readFile(join(projectRoot, 'cloudflare/worker.mjs'), 'utf8');
  if (promotion && digest(Buffer.from(candidateWorker)) !== promotion.workerSha256) {
    throw new Error('Código compartilhado do Worker difere do revisado para esta promoção de LP.');
  }
  const differences = criticalWorkerFeatures
    .filter((feature) => !candidateWorker.includes(feature))
    .map((feature) => `Worker: recurso crítico ausente no código candidato (${feature})`);
  if (process.env.CLOUDFLARE_API_TOKEN) {
    const liveWorker = await liveWorkerFeatures();
    differences.push(...criticalWorkerFeatures
      .filter((feature) => liveWorker.includes(feature) && !candidateWorker.includes(feature))
      .map((feature) => `Worker: recurso ativo ausente no código candidato (${feature})`));
    differences.push(...await domainDifferences());
  }
  differences.push(...await bindingDifferences(before.versionId, candidateWorker.includes('createNotionBriefingPage')));
  differences.push(...await compareProtectedPages((asset) => readFile(join(candidateAssets, asset)), fetch, promotion));
  const after = await activeVersion();
  if (before.versionId !== after.versionId || before.deploymentId !== after.deploymentId) {
    differences.push('Cloudflare recebeu outro deploy durante a verificação. Recomece a auditoria.');
  }
  return { activeVersion: after.versionId, differences };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = await runPreflight({ enforceGit: !process.argv.includes('--audit'), promotion: await readPromotion(process.argv.slice(2)) });
    console.log(`Worker ativo: ${result.activeVersion}`);
    if (result.differences.length) {
      for (const difference of result.differences) console.error(`BLOQUEADO: ${difference}`);
      process.exitCode = 1;
    } else {
      console.log('Preflight aprovado: páginas protegidas e recursos críticos preservados.');
    }
  } catch (error) {
    console.error(`BLOQUEADO: ${error.message}`);
    process.exitCode = 1;
  }
}
