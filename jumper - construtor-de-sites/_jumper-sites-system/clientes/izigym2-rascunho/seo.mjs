import { siteOrigin } from './routes.mjs';

const dayOfWeek = {
  'Segunda a sexta': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  'Sábado': ['Saturday'],
  'Domingo': ['Sunday'],
  'Domingos e feriados': ['Sunday'],
};

function escapeAttribute(value) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function jsonLd(value) {
  return `<script type="application/ld+json">${JSON.stringify(value).replaceAll('<', '\\u003c')}</script>`;
}

function healthClub(unit, canonical, mediaOrigin) {
  if (unit.status !== 'open' || !unit.address.mapEmbed) return '';
  const address = [unit.address.street, unit.address.district, unit.city, unit.state].filter(Boolean).join(', ');
  const hours = (unit.hours ?? []).flatMap(([label, range]) => {
    const matches = range.match(/^(\d{2})h(\d{2})? às (\d{2})h(\d{2})?$/);
    if (!dayOfWeek[label] || !matches) return [];
    const [, start, startMinutes = '00', end, endMinutes = '00'] = matches;
    return [{
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: dayOfWeek[label].map(day => `https://schema.org/${day}`),
      opens: `${start}:${startMinutes}`,
      closes: `${end}:${endMinutes}`,
    }];
  });
  const business = {
    '@context': 'https://schema.org',
    '@type': 'HealthClub',
    '@id': canonical + '#academia',
    name: `IZI Gym ${unit.name}`,
    url: canonical,
    image: [`${mediaOrigin}/assets/${unit.image}`],
    telephone: unit.contact?.[1]?.replace(/^tel:/, ''),
    address: {
      '@type': 'PostalAddress',
      streetAddress: unit.address.street,
      addressLocality: unit.city,
      addressRegion: unit.state,
      postalCode: unit.address.postalCode,
      addressCountry: 'BR',
    },
    openingHoursSpecification: hours,
    hasMap: unit.googleBusinessProfile ?? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
  };
  const profiles = [unit.googleBusinessProfile, unit.wellhub].filter(Boolean);
  if (profiles.length) business.sameAs = profiles;
  return jsonLd(business);
}

export function renderSeo(route, unit, { heroImage, previewOrigin }) {
  const title = escapeAttribute(route.title);
  const description = escapeAttribute(route.description);
  const tags = [
    '<meta name="robots" content="noindex, nofollow">',
    `<meta name="description" content="${description}">`,
    `<title>${title}</title>`,
  ];
  if (['editorial', 'medicao', '404'].includes(route.page)) return tags.join('\n  ');

  const canonical = siteOrigin + route.path;
  const mediaOrigin = previewOrigin || siteOrigin;
  tags.push(
    `<link rel="canonical" href="${canonical}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="pt_BR">',
    '<meta property="og:site_name" content="IZI Gym">',
    `<meta property="og:url" content="${mediaOrigin + route.path}">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta property="og:image" content="${mediaOrigin}/assets/${heroImage}">`,
  );
  if (unit) {
    const business = healthClub(unit, canonical, mediaOrigin);
    if (business) tags.push(business);
  }
  return tags.join('\n  ');
}

export function renderSitemap(routes) {
  const paths = routes.filter(route => route.sitemap).map(route => `  <url><loc>${siteOrigin}${route.path}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths,
    '</urlset>',
    '',
  ].join('\n');
}
