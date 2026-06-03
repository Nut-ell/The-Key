// Injects vignette + film grain DOM overlays
export function mountEffects(container) {
  const vig = document.createElement('div');
  vig.id = 'vignette';
  container.appendChild(vig);

  const grain = document.createElement('div');
  grain.id = 'grain';
  container.appendChild(grain);
}
