import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { compareProtectedPages, protectedPages, readPromotion, validatePromotionScope } from '../preflight-hoster.mjs';
const digest = value => createHash('sha256').update(value).digest('hex');
const asset = 'cerrocora/index.html';
const candidate = name => Buffer.from(`${name}:candidate`);
const fixture = (current = 'previous', otherChanged = false) => async url => {
 const entry = protectedPages.find(([, address]) => address === url);
 const value = entry[2] === asset ? current : (otherChanged && entry[2] === 'rodeio/index.html' ? 'unexpected' : `${entry[2]}:candidate`);
 return new Response(value);
};
const promotion = { pages: [{ asset, candidateSha256: digest(candidate(asset)), publishedSha256: [digest('previous'), digest(candidate(asset))] }] };
test('ordinary preflight rejects changed protected page', async () => {
 assert.equal((await compareProtectedPages(candidate, fixture())).length, 1);
});
test('reviewed promotion accepts only its exact source or destination', async () => {
 assert.deepEqual(await compareProtectedPages(candidate, fixture(), promotion), []);
 assert.deepEqual(await compareProtectedPages(candidate, fixture(`${asset}:candidate`), promotion), []);
 assert.equal((await compareProtectedPages(candidate, fixture('another-deployment'), promotion)).length, 1);
});
test('promotion rejects a candidate differing from the reviewed hash', async () => {
 const changed = name => name === asset ? Buffer.from('unexpected candidate') : candidate(name);
 assert.equal((await compareProtectedPages(changed, fixture(), promotion)).length, 1);
});
test('promotion cannot exempt an unrelated client', async () => {
 const differences = await compareProtectedPages(candidate, fixture('previous', true), promotion);
 assert.equal(differences.length, 1);
 assert.match(differences[0], /Rodeio/);
});

test('franchise admin promotion fixes the exact independent D1 and keeps the existing page scope', async () => {
 const release = await readPromotion(['--promote=izi-franquias-admin-2026-10-08']);
 assert.equal(release.scope, 'izi-franquias-admin');
 assert.deepEqual(release.franchiseDatabase, {binding:'IZI_FRANCHISE_DB',database_id:'4553bc65-eeb8-4404-aa57-e44692bcc9a3'});
 assert.deepEqual(release.pages.map(page=>page.asset).sort(), ['cerrocora/index.html','izigym-lp-vilaromana/index.html']);
 await assert.rejects(readPromotion(['--promote=any-other-client']), /desconhecida/);
});

test('tracking release uses its own reviewed hashes without widening the page scope', async () => {
 const release = await readPromotion(['--promote=cerrocora-tracking-2026-10-12']);
 const previous = await readPromotion(['--promote=cerrocora-direct-checkout-2026-10-08']);
 assert.equal(release.scope, 'cerrocora');
 assert.deepEqual(release.pages.map(page=>page.asset).sort(), ['cerrocora/index.html','izigym-lp-vilaromana/index.html']);
 assert.notEqual(release.pages[0].candidateSha256, previous.pages[0].candidateSha256);
 assert.ok(release.pages[0].publishedSha256.includes(previous.pages[0].candidateSha256));
 assert.deepEqual(release.pages[1].publishedSha256, ['f4fd8685e2b899c49b44d13f4cd738215c6b6d506dc5c2031400c2c6ddbfc3ea']);
 await assert.rejects(readPromotion(['--promote=cerrocora-tracking-2026-10-12', '--promote=any-other-client']), /desconhecida/);
});


test('hours promotion is restricted to the principal and the previously reviewed Vila Romana asset', async () => {
 const release = await readPromotion(['--promote=principal-horarios-2026-10-26']);
 const previous = await readPromotion(['--promote=principal-tracking-2026-10-13']);
 assert.equal(release.scope, 'principal');
 assert.deepEqual(release.pages.map(page=>page.asset).sort(), ['_official/izigym/index.shell','izigym-lp-vilaromana/index.html']);
 assert.deepEqual(release.pages[1], previous.pages[1]);
 assert.ok(release.pages[0].publishedSha256.includes(previous.pages[0].candidateSha256));
 assert.ok(release.pages[0].publishedSha256.includes(release.pages[0].candidateSha256));
 for (const asset of ['rodeio/index.html', 'cerrocora/index.html', 'izigym/index.html']) {
  assert.throws(()=>validatePromotionScope({...release,pages:[...release.pages,{...release.pages[0],asset}]}, 'principal-horarios-2026-10-26'), /escopo revisado/);
 }
});

test('combined IZI publication pins only the approved form and hours and cannot exempt another client', async () => {
 const release = await readPromotion(['--promote=izi-clixx-horarios-2026-10-26']);
 assert.equal(release.scope, 'izi-clixx-horarios');
 assert.deepEqual(release.pages.map(page => page.asset).sort(), ['_official/izigym/index.shell', 'cerrocora/index.html', 'izigym-lp-vilaromana/index.html']);
 const hours = await readPromotion(['--promote=principal-horarios-2026-10-26']);
 const form = await readPromotion(['--promote=cerrocora-clixx-form-2026-10-26']);
 assert.deepEqual(release.pages, [hours.pages[0], ...form.pages]);
 for (const asset of ['rodeio/index.html', 'casabelie/index.html', 'izigym/index.html']) {
  assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, 'izi-clixx-horarios-2026-10-26'), /escopo revisado/);
 }
 assert.throws(() => validatePromotionScope({...release, pages:release.pages.slice(1)}, 'izi-clixx-horarios-2026-10-26'), /escopo revisado/);
 assert.throws(() => validatePromotionScope({...release, pages:[release.pages[0],release.pages[0],release.pages[2]]}, 'izi-clixx-horarios-2026-10-26'), /escopo revisado/);
});


test('institutional copies keep strict comparison for both previews and the official', async () => {
 const release = await readPromotion(['--promote=izi-development-copies-2026-10-29']);
 assert.equal(release.scope, 'izi-development-copies');
 assert.deepEqual(release.pages.map(page => page.asset), ['izigym-lp-vilaromana/index.html']);
 for (const asset of ['izigym/index.html', 'izigym2/index.html', '_official/izigym/index.shell']) {
  assert.ok(protectedPages.some(page => page[2] === asset));
  assert.ok(!release.pages.some(page => page.asset === asset));
 }
 assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0], asset:'rodeio/index.html'}]}, 'izi-development-copies-2026-10-29'));
});

test('approved bioimpedance release permits only Cerro Cora, preserving previews and institutional', async () => {
 const release = await readPromotion(['--promote=cerrocora-bioimpedancia-2026-11-03']);
 assert.equal(release.scope, 'cerrocora-benefits');
 assert.equal(release.release, 'cerrocora-bioimpedancia-2026-11-03');
 assert.deepEqual(release.pages.map(page => page.asset), ['cerrocora/index.html']);
 for (const asset of ['_official/izigym/index.shell', 'izigym/index.html', 'izigym-lp-vilaromana/index.html', 'rodeio/index.html']) {
  assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0], asset}]}, release.release), /escopo revisado/);
 }
 const before = fixture('reviewed baseline');
 const own = {pages:[{asset,candidateSha256:digest(candidate(asset)),publishedSha256:[digest('reviewed baseline')]}]};
 assert.deepEqual(await compareProtectedPages(candidate,before,own),[]);
 const institutionalDrift = async url => url === 'https://www.izigym.com.br/' ? new Response('unapproved institutional change') : before(url);
 assert.ok((await compareProtectedPages(candidate,institutionalDrift,own)).some(message=>message.includes('IZI Gym oficial')));
});

test('bioimpedance promotion permits only the institutional official page', async () => {
 const release = await readPromotion(['--promote=principal-bioimpedance-2026-11-03']);
 assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
 for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
  assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0], asset}]}, 'principal-bioimpedance-2026-11-03'), /escopo revisado/);
 }
});

test('Prime offer promotion permits only the institutional official page', async () => {
  const releaseName = 'principal-prime-099-2026-11-12';
  const release = await readPromotion([`--promote=${releaseName}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    const pages = [...release.pages, {...release.pages[0], asset}];
    assert.throws(() => validatePromotionScope({...release, pages}, releaseName), /escopo revisado/);
  }
});


test('approved design and mobile release permits only the principal official', async () => {
  const name = 'principal-design-mobile-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.equal(release.scope, 'principal-design-mobile');
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'izigym2/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});


test('restoration permits only the institutional official and preserves development', async () => {
  const name = 'principal-restore-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('final approved publication permits only the institutional official', async () => {
  const name = 'principal-approved-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'izigym2/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('mobile close alignment release permits only the institutional official', async () => {
  const name = 'principal-mobile-close-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('menu-right promotion permits only the institutional official', async () => {
  const name = 'principal-menu-right-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('CTA order promotion permits only the institutional official', async () => {
  const name = 'principal-mobile-cta-order-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('FAQ pill typography promotion permits only the institutional official', async () => {
  const name = 'principal-faq-pills-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('round close promotion permits only the institutional official', async () => {
  const name = 'principal-close-round-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('hero background height promotion permits only the institutional official', async () => {
  const name = 'principal-hero-bg-vh-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('visible full-screen hero promotion permits only the institutional official', async () => {
  const name = 'principal-hero-visible-vh-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('sticky scroll promotion permits only the institutional official', async () => {
  const name = 'principal-sticky-scroll-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('mobile hero centering promotion permits only the institutional official', async () => {
  const name = 'principal-hero-center-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('sticky-after-hero promotion permits only the institutional official', async () => {
  const name = 'principal-sticky-after-hero-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('slow sticky fade promotion permits only the institutional official', async () => {
  const name = 'principal-sticky-slow-fade-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('gallery spacing promotion permits only the institutional official', async () => {
  const name = 'principal-gallery-gap-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('mobile plan order promotion permits only the institutional official', async () => {
  const name = 'principal-mobile-plan-order-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('Prime CTA target promotion permits only the institutional official', async () => {
  const name = 'principal-prime-cta-target-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('Prime sticky visibility promotion permits only the institutional official', async () => {
  const name = 'principal-sticky-prime-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('Prime Black Friday price promotion permits only the institutional official', async () => {
  const name = 'principal-prime-027-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});


test('Black Friday promotion is restricted to Cerro Cora, preserving institutional and other previews', async () => {
 const release = await readPromotion(['--promote=cerrocora-black-friday-2026-11-18']);
 assert.equal(release.scope, 'cerrocora-offer');
 assert.deepEqual(release.pages.map(page => page.asset), ['cerrocora/index.html']);
 for (const asset of ['_official/izigym/index.shell', 'izigym/index.html', 'izigym-lp-vilaromana/index.html', 'rodeio/index.html']) {
  assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0], asset}]}, 'cerrocora-black-friday-2026-11-18'), /escopo revisado/);
 }
});

test('Prime campaign period promotion permits only the institutional official', async () => {
  const name = 'principal-prime-period-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});


test('Cerro Cora campaign dates promotion preserves institutional and other sites', async () => {
  const name = 'cerrocora-periodo-2026-11-18';
  const release = await readPromotion([`--promote=${name}`]);
  assert.equal(release.scope, 'cerrocora-offer');
  assert.deepEqual(release.pages.map(page => page.asset), ['cerrocora/index.html']);
  for (const asset of ['_official/izigym/index.shell', 'izigym-lp-vilaromana/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});

test('Prime BLACKIZI checkout promotion permits only the institutional official', async () => {
  const name = 'principal-prime-blackizi-2026-11-30';
  const release = await readPromotion([`--promote=${name}`]);
  assert.deepEqual(release.pages.map(page => page.asset), ['_official/izigym/index.shell']);
  for (const asset of ['cerrocora/index.html', 'izigym/index.html', 'rodeio/index.html']) {
    assert.throws(() => validatePromotionScope({...release, pages:[...release.pages, {...release.pages[0],asset}]}, name), /escopo revisado/);
  }
});
