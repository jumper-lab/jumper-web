import { units } from './units.mjs';

const dimensions = {
  ...Object.fromEntries(units.map(({ image, imageSize }) => [image, imageSize])),
  'hero.webp': [1700, 1133],
  'community.webp': [1800, 1013],
  'strength.webp': [1800, 1350],
  'group.webp': [1000, 1333],
  'training.webp': [1000, 1332],
  'alto-gallery.webp': [666, 1000],
  'galeria-cardio.webp': [1152, 864],
  'galeria-cycle.webp': [1152, 864],
  'galeria-equipamentos.webp': [768, 1152],
  'tour-poster.webp': [800, 450],
  'banner-unidades.webp': [1800, 1350],
  'banner-glp1.webp': [967, 1450],
  'banner-franquias.webp': [1440, 1213],
  'banner-termos.webp': [967, 1450],
  'banner-regulamentos.webp': [967, 1450],
  'banner-editorial.webp': [1440, 1218],
};

const variants = {
  'hero.webp': [1280],
  'alto.webp': [480, 800, 960],
  'parque-10.webp': [480, 800],
  'djalma-institucional.webp': [480],
  'community.webp': [800, 1200],
  'strength.webp': [640, 960, 1280],
  'group.webp': [480, 750],
  'training.webp': [480, 750],
  'alto-gallery.webp': [384],
  'galeria-cardio.webp': [480, 800],
  'galeria-cycle.webp': [480, 800],
  'galeria-equipamentos.webp': [480],
  'banner-unidades.webp': [640, 1100],
  'banner-glp1.webp': [640],
  'banner-franquias.webp': [640, 1100],
  'banner-termos.webp': [640],
  'banner-regulamentos.webp': [640],
  'banner-editorial.webp': [640, 1100],
};

// Account for the extra source width needed by object-fit: cover on these slots.
export const railImageSizes = '(max-width: 560px) min(93vw, 32rem), clamp(25rem, 40vw, 50rem)';

export function imageAttributes(image, sizes) {
  const source = `./assets/${image}`;
  if (!dimensions[image]) return `src="${source}"`;

  const [width, height] = dimensions[image];
  const base = `src="${source}" width="${width}" height="${height}"`;
  const candidates = variants[image];
  if (!candidates) return base;

  const stem = image.slice(0, -'.webp'.length);
  const sources = candidates.map(candidate => `./assets/${stem}-${candidate}.webp ${candidate}w`);
  sources.push(`${source} ${width}w`);
  return `${base} srcset="${sources.join(', ')}" sizes="${sizes}"`;
}
