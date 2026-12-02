const shapes = {
  membership: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M6 10h4m-4 4h3m4.5-1.5 1.8 1.8 3.2-3.6"/>',
  conversation: '<path d="M6.5 4.5h11a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-4 3v-3a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3Z"/><path d="M8 9.5h8M8 13h5"/>',
  comparison: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M12 5v14M6.5 9h2m7 0h2m-11 4h2m7 0h2"/>',
  calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M7.5 3.5v4m9-4v4m-13 3h17m-13 5h3m3 0h3"/>',
  storefront: '<path d="M3 10.5 5.5 5h13l2.5 5.5a3 3 0 0 1-4.5 2.5 3 3 0 0 1-4.5 0 3 3 0 0 1-4.5 0A3 3 0 0 1 3 10.5ZM4.5 13.7V20h15v-6.3M10 20v-4h4v4"/>',
  location: '<path d="M19 10a7 7 0 1 0-14 0c0 4.5 7 10.5 7 10.5s7-6 7-10.5Z"/><circle cx="12" cy="10" r="2.3"/>',
  photo: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m3.5 16 4.5-4 4.5 4 3-3 5 4"/><circle cx="15.5" cy="9" r="1.2"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M17.15 6.85h.01"/>',
  top: '<path d="M6 8.5h12"/><path class="top-arrow-out" d="m7 17.5 5-5 5 5"/><path class="top-arrow-in" d="m7 17.5 5-5 5 5"/>',
};

export function actionIcon(name) {
  return `<svg class="action-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes[name]}</svg>`;
}
