import { spawn, execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPromotion } from './preflight-hoster.mjs';
import { activeVersion } from './preflight-hoster.mjs';
import { writeFile } from 'node:fs/promises';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = resolve(projectRoot, '../../../..');
const operationsBinding = 'JUMPER_HUB_OPERATIONS';
const mode = process.argv[2];
const suppliedFlags = process.argv.slice(3);
if (!['live', 'dev', 'dev-worker'].includes(mode)) throw new Error('Modo de deploy inválido.');
if (mode === 'live') await readPromotion(suppliedFlags);
if (mode === 'dev-worker' && suppliedFlags.length) throw new Error('Este modo não aceita flags adicionais.');
const worker = mode === 'live' ? 'jumper-hoster' : 'jumper-hoster-dev';
const flags = mode === 'dev-worker' ? ['--worker-only'] : suppliedFlags;
const key = `deploy/${worker}/${randomUUID()}`;
const commitSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repositoryRoot, encoding: 'utf8' }).trim();
const startedAt = new Date().toISOString();
const scheduledIzi = mode === 'live' && suppliedFlags.length === 1 && ['--promote=izi-coupon-2027-2026-12-01', '--promote=cerrocora-sem-faixa-banner-2026-12-01', '--promote=cerrocora-condicoes-banner-2026-12-01', '--promote=cerrocora-banner-janeiro-2026-12-01', '--promote=cerrocora-hero-benefit-2026-12-01', '--promote=cerrocora-oferta-dezembro-2026-12-01', '--promote=cerrocora-remove-label-2026-12-01', '--promote=cerrocora-dezembro-2026-12-01', '--promote=cerrocora-periodo-2026-11-18', '--promote=cerrocora-black-friday-2026-11-18', '--promote=principal-design-mobile-2026-11-18', '--promote=izi-december-prices-2026-12-01', '--promote=principal-home-offer-copy-2026-12-01', '--promote=principal-prime-december-2026-11-30', '--promote=principal-prime-blackizi-2026-11-30', '--promote=principal-prime-period-2026-11-18', '--promote=principal-prime-027-2026-11-18', '--promote=principal-sticky-prime-2026-11-18', '--promote=principal-prime-cta-target-2026-11-18', '--promote=principal-mobile-plan-order-2026-11-18', '--promote=principal-gallery-gap-2026-11-18', '--promote=principal-sticky-slow-fade-2026-11-18', '--promote=principal-sticky-after-hero-2026-11-18', '--promote=principal-hero-center-2026-11-18', '--promote=principal-sticky-scroll-2026-11-18', '--promote=principal-hero-visible-vh-2026-11-18', '--promote=principal-hero-bg-vh-2026-11-18', '--promote=principal-close-round-2026-11-18', '--promote=principal-faq-pills-2026-11-18', '--promote=principal-mobile-cta-order-2026-11-18', '--promote=principal-menu-right-2026-11-18', '--promote=principal-mobile-close-2026-11-18', '--promote=principal-approved-2026-11-18', '--promote=principal-restore-2026-11-18', '--promote=izi-official-2026-11-01', '--promote=principal-bioimpedance-2026-11-03', '--promote=cerrocora-bioimpedancia-2026-11-03', '--promote=principal-cep-2026-11-09', '--promote=principal-prime-099-2026-11-12'].includes(suppliedFlags[0]);
const hubOnly = mode === 'live' && suppliedFlags.length === 0;
const report = {commitSha, startedAt, phase:'initializing', result:'running'};
async function checkpoint(values) {
  Object.assign(report, values);
  if (scheduledIzi && process.env.IZI_RELEASE_REPORT) await writeFile(process.env.IZI_RELEASE_REPORT, JSON.stringify(report,null,2));
}
let phase = 'Preparando o pacote';
let writes = Promise.resolve();
let reportedHeartbeatFailure = false;

function command(binary, args, { quiet = false } = {}) {
  return new Promise((resolveCommand, reject) => {
    const child = spawn(binary, args, { cwd: projectRoot, stdio: quiet ? 'ignore' : 'inherit' });
    child.on('error', reject);
    child.on('close', (code) => code === 0 ? resolveCommand() : reject(new Error(`${binary} ${args[0]} terminou com código ${code}.`)));
  });
}

function updateMarker() {
  const value = JSON.stringify({ source: worker, phase, startedAt, updatedAt: new Date().toISOString(), commitSha });
  writes = writes.catch(() => {}).then(() => command('npx', [
    '--no-install', 'wrangler', 'kv', 'key', 'put', key, value,
    '--binding', operationsBinding, '--config', 'wrangler.jsonc', '--remote', '--ttl', '180',
  ], { quiet: true }));
  return writes;
}

async function stage(label, binary, args) {
  phase = label;
  await checkpoint({phase:label});
  await updateMarker();
  await command(binary, args);
}

async function main() {
  await checkpoint({phase:'preparing'});
  await updateMarker();
  const heartbeat = setInterval(() => {
    updateMarker().catch(() => {
      if (!reportedHeartbeatFailure) console.error('Atenção: a Sala de Máquinas não recebeu uma atualização deste deploy.');
      reportedHeartbeatFailure = true;
    });
  }, 45_000);
  try {
    await stage('Gerando o pacote', 'npm', mode === 'live'
      ? ['run', 'build:cloudflare']
      : ['run', 'build:cloudflare:dev', '--', ...flags]);
    if (scheduledIzi || hubOnly) await stage('Preservando as páginas de clientes fora do escopo', 'node', ['scripts/stage-izi-release.mjs']);
    await stage('Conferindo páginas e versões antes da publicação', 'node', [
      mode === 'live' ? 'scripts/preflight-hoster.mjs' : 'scripts/preflight-hoster-dev.mjs', ...flags,
    ]);
    if (scheduledIzi) await checkpoint({before:await activeVersion()});
    await checkpoint({publicationAttempted:true});
    await stage('Publicando na Cloudflare', 'node', [
      mode === 'live' ? 'scripts/deploy-hoster.mjs' : 'scripts/deploy-hoster-dev.mjs', ...flags,
    ]);
    await stage('Verificando a publicação', 'node', [
      mode === 'live' ? 'scripts/preflight-hoster.mjs' : 'scripts/preflight-hoster-dev.mjs', '--audit', ...flags,
    ]);
    await checkpoint({result:'success', after:scheduledIzi ? await activeVersion() : undefined, finishedAt:new Date().toISOString()});
  } catch (error) {
    let current;
    if (scheduledIzi && report.publicationAttempted) {
      try { current = await activeVersion(); } catch { current = {unknown:true}; }
    }
    await checkpoint({result:'failure', current, finishedAt:new Date().toISOString()});
    if (scheduledIzi) console.error('Falha na fase: ' + report.phase + '. Não repetir o deploy sem conferir a versão ativa. Nenhum rollback foi executado.');
    throw error;
  } finally {
    clearInterval(heartbeat);
    await writes.catch(() => {});
    await command('npx', ['--no-install', 'wrangler', 'kv', 'key', 'delete', key,
      '--binding', operationsBinding, '--config', 'wrangler.jsonc', '--remote'], { quiet: true }).catch(() => {
      console.error('Atenção: marcador temporário não pôde ser removido; ele expira automaticamente.');
    });
  }
}

main().catch((error) => { console.error(`Deploy interrompido: ${error.message}`); process.exitCode = 1; });
