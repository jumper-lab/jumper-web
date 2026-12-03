import { coverImageSizes, imageAttributes } from './media.mjs';

export function renderInsideHero({
  image, label, title, description, actions = '', position = 'center', alt = '', compact = false,
}) {
  const sizes = coverImageSizes(image, '100svh', 1.1);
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
    </div>
  </section>`;
}
