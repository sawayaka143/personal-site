import { getShelfSprite } from '../art/pixelSprites';
import { buildLocalizedHref } from '../i18n/engine';
import type { LocaleDictionary } from '../types';
import { escapeHtml } from '../utils/html';

export function renderInterestsPage(dict: LocaleDictionary): string {
  const ins = dict.interests;

  return `
    <section class="panel">
      <h1>${escapeHtml(ins.heading)}</h1>
      <p class="lead">${escapeHtml(ins.subheading)}</p>

      <div class="cards-grid cards-grid--2 shelf-grid">
        ${ins.items
          .map(
            (item) => `
            <article class="subcard subcard--white shelf-card">
              <div class="shelf-mini-head">
                <span aria-hidden="true">${getShelfSprite(item.id)}</span>
                <div>
                  <span class="pill-badge">${escapeHtml(item.subtitle)}</span>
                  <h2 class="subcard__title">${escapeHtml(item.title)}</h2>
                </div>
              </div>
              <p class="subcard__body">${escapeHtml(item.description)}</p>
              <p class="shelf-card__note">${escapeHtml(item.slotNote)}</p>
            </article>`
          )
          .join('')}

        <article class="subcard shelf-card">
          <h2 class="subcard__title">${escapeHtml(ins.paletteCardTitle)}</h2>
          <p class="subcard__body">${escapeHtml(ins.paletteCardBody)}</p>
        </article>
      </div>

      <div class="page-pager">
        <a class="pixel-btn" href="${escapeHtml(buildLocalizedHref('./work.html', dict.code))}">
          ${escapeHtml(ins.prevLinkLabel)}
        </a>
        <a class="pixel-btn pixel-btn--primary" href="${escapeHtml(buildLocalizedHref('./contact.html', dict.code))}">
          ${escapeHtml(ins.nextLinkLabel)}
        </a>
      </div>
    </section>
  `;
}
