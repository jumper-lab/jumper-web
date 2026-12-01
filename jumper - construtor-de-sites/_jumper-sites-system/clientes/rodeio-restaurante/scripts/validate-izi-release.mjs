import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const project = fileURLToPath(new URL('../',import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export async function inventory(root, prefixes=['_official/izigym','cerrocora']) {
  const result={};
  async function visit(path) {
    for(const entry of await readdir(resolve(root,path),{withFileTypes:true})) {
      const name=path+'/'+entry.name;
      if(entry.isDirectory()) await visit(name);
      else if(entry.isFile()) result[name]=hash(await readFile(resolve(root,name)));
      else throw new Error('Asset não regular: '+name);
    }
  }
  for(const prefix of prefixes) await visit(prefix);
  return Object.fromEntries(Object.entries(result).sort());
}
export async function validateIziRelease(root=resolve(project,'hoster-dist'), reviewedRelease=null) {
  const release=reviewedRelease ?? JSON.parse(await readFile(resolve(project,'data/releases/principal-bioimpedance-2026-11-03.json')));
  if(JSON.stringify(await inventory(root))!==JSON.stringify(release.assets)) throw new Error('Pacote oficial difere da revisão: assets adicionados, removidos ou alterados.');
  // Cerro-only promotion preserves the institutional official bundle even when its dev differs.
  if (!['cerrocora-benefits', 'cerrocora-offer'].includes(release.scope)) for(const relative of ['src/data/plans.ts','src/components/gym/FAQSection.tsx']) {
    const a=await readFile(resolve(project,'../izigym-site',relative),'utf8');
    const b=await readFile(resolve(project,'../izigym-site-dev',relative),'utf8');
    if(a.replaceAll('\r\n','\n')!==b.replaceAll('\r\n','\n')) throw new Error('Ajuste dev não promovido: '+relative);
  }
  const bytes=await readFile(resolve(project,'../izigym-lp/src/pages/simple.astro'));
  if(hash(bytes)!==release.lpSourceSha256) throw new Error('Fonte oficial da LP difere da revisão.');
  console.log('Pacote IZI corresponde ao manifesto revisado.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const flags=process.argv.slice(2);
  const releases = ['izi-coupon-2027-2026-12-01', 'cerrocora-sem-faixa-banner-2026-12-01', 'cerrocora-condicoes-banner-2026-12-01', 'cerrocora-banner-janeiro-2026-12-01', 'cerrocora-hero-benefit-2026-12-01', 'cerrocora-oferta-dezembro-2026-12-01', 'cerrocora-remove-label-2026-12-01', 'cerrocora-dezembro-2026-12-01', 'cerrocora-periodo-2026-11-18', 'cerrocora-black-friday-2026-11-18', 'principal-design-mobile-2026-11-18', 'izi-december-prices-2026-12-01', 'principal-home-offer-copy-2026-12-01', 'principal-prime-december-2026-11-30', 'principal-prime-blackizi-2026-11-30', 'principal-prime-period-2026-11-18', 'principal-prime-027-2026-11-18', 'principal-sticky-prime-2026-11-18', 'principal-prime-cta-target-2026-11-18', 'principal-mobile-plan-order-2026-11-18', 'principal-gallery-gap-2026-11-18', 'principal-sticky-slow-fade-2026-11-18', 'principal-sticky-after-hero-2026-11-18', 'principal-hero-center-2026-11-18', 'principal-sticky-scroll-2026-11-18', 'principal-hero-visible-vh-2026-11-18', 'principal-hero-bg-vh-2026-11-18', 'principal-close-round-2026-11-18', 'principal-faq-pills-2026-11-18', 'principal-mobile-cta-order-2026-11-18', 'principal-menu-right-2026-11-18', 'principal-mobile-close-2026-11-18', 'principal-approved-2026-11-18', 'principal-restore-2026-11-18', 'cerrocora-bioimpedancia-2026-11-03', 'principal-cep-2026-11-09', 'principal-prime-099-2026-11-12'];
  const name = flags[0]?.slice('--release='.length);
  if (flags.length > 1 || (flags.length && (!flags[0].startsWith('--release=') || !releases.includes(name)))) throw new Error('Argumento de revisão inválido.');
  const release = name ? JSON.parse(await readFile(resolve(project, `data/releases/${name}.json`))) : null;
  await validateIziRelease(undefined, release);
}
