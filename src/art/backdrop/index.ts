import { renderClouds } from './clouds';
import { renderGreenery } from './greenery';
import { renderSky } from './sky';

export function renderLavenderBackdropSvg(className = 'site-backdrop__svg'): string {
  return `<svg class="${className}" viewBox="0 0 320 180" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">
    ${renderSky()}
    ${renderClouds()}
    ${renderGreenery()}
  </svg>`;
}
