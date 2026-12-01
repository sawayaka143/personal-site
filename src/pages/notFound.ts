import { pixelMeadowCatSvg } from '../art/pixelSprites';
import { buildLocalizedHref } from '../i18n/engine';
import type { LocaleDictionary } from '../types';
import { escapeHtml } from '../utils/html';

export function renderNotFoundPage(dict: LocaleDictionary): string {
  const nf = dict.notFound;

  return `
    <section class="panel not-found-panel">
      <span class="eyebrow">${escapeHtml(nf.code)}</span>
      <h1>${escapeHtml(nf.heading)}</h1>
      <p class="lead">${escapeHtml(nf.description)}</p>

      <div class="not-found-art" aria-hidden="true">
        ${pixelMeadowCatSvg()}
      </div>

      <div class="cta-row">
        <a class="pixel-btn pixel-btn--primary" href="${escapeHtml(buildLocalizedHref('./index.html', dict.code))}">
          ${escapeHtml(nf.backHomeLabel)}
        </a>
        <a class="pixel-btn" href="${escapeHtml(buildLocalizedHref('./work.html', dict.code))}">
          ${escapeHtml(nf.secondaryLabel)}
        </a>
      </div>
    </section>
  `;
}
