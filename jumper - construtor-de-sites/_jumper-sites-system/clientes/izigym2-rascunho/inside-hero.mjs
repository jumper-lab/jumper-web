import { coverImageSizes, imageAttributes } from './media.mjs';

export function renderInsideHero({
  image, label, title, description, actions = '', position = 'center', alt = '', credit = '', compact = false,
}) {
  const portraitHeight = compact ? '21rem' : 'clamp(24rem, 59svh, 32rem)';
  const wideHeight = compact ? 'clamp(22rem, 53svh, 35rem)' : 'clamp(27rem, 68svh, 47rem)';
  const sizes = `(max-width: 760px) ${coverImageSizes(image, portraitHeight, 1.05)}, ${coverImageSizes(image, wideHeight, 1.05)}`;
  return `<section class="inner-hero inside-cover${compact ? ' inside-cover--compact' : ''}" aria-labelledby="inside-cover-title" data-hero-image="${image}"
    style="--inside-cover-focus: ${position}">
    <div class="inside-cover-media">
      <img ${imageAttributes(image, sizes)} alt="${alt}" fetchpriority="high" decoding="async">
    </div>
    <div class="shell inside-cover-shell">
      <div class="inside-cover-content">
        <p class="eyebrow">${label}</p>
        <h1 id="inside-cover-title">${title}</h1>
        <p class="inside-cover-description">${description}</p>
        ${actions ? `<div class="actions">${actions}</div>` : ''}
      </div>
      ${credit ? `<p class="inside-cover-credit">${credit}</p>` : ''}
    </div>
  </section>`;
}
