import { getShelfSprite } from '../art/pixelSprites';
import { buildLocalizedHref } from '../i18n/engine';
import type { LocaleDictionary, ShelfItemId } from '../types';
import { escapeHtml } from '../utils/html';

export interface InterestsState {
  activeShelf: ShelfItemId;
}

export function renderInterestsPage(dict: LocaleDictionary, state: InterestsState): string {
  const ins = dict.interests;
  const activeItem = ins.items.find((item) => item.id === state.activeShelf) ?? ins.items[0];

  return `
    <section class="panel">
      <h1>${escapeHtml(ins.heading)}</h1>
      <p class="lead">${escapeHtml(ins.subheading)}</p>

      <div class="shelf-tabs" role="tablist" aria-label="${escapeHtml(ins.tablistLabel)}">
        ${ins.items
          .map((item) => {
            const selected = item.id === activeItem.id;
            return `<button
              type="button"
              id="tab-${item.id}"
              class="shelf-tab ${selected ? 'is-active' : ''}"
              role="tab"
              aria-selected="${selected}"
              aria-controls="panel-${item.id}"
              data-shelf-tab="${item.id}"
            >${escapeHtml(item.title)}</button>`;
          })
          .join('')}
      </div>

      <div
        id="panel-${activeItem.id}"
        class="shelf-stage"
        role="tabpanel"
        aria-labelledby="tab-${activeItem.id}"
      >
        <div class="shelf-stage__icon" aria-hidden="true">
          ${getShelfSprite(activeItem.id)}
        </div>
        <div class="shelf-stage__body">
          <span class="pill-badge">${escapeHtml(activeItem.subtitle)}</span>
          <h2>${escapeHtml(activeItem.title)}</h2>
          <p>${escapeHtml(activeItem.description)}</p>
          <p class="shelf-stage__note">${escapeHtml(activeItem.slotNote)}</p>
        </div>
      </div>
    </section>

    <section class="panel">
      <h2 class="section-heading">${escapeHtml(ins.allShelfHeading)}</h2>
      <div class="cards-grid cards-grid--2">
        ${ins.items
          .map(
            (item) => `
            <article class="subcard subcard--white">
              <div class="shelf-mini-head">
                <span aria-hidden="true">${getShelfSprite(item.id)}</span>
                <div>
                  <span class="pill-badge">${escapeHtml(item.subtitle)}</span>
                  <h3 class="subcard__title">${escapeHtml(item.title)}</h3>
                </div>
              </div>
              <p class="subcard__body">${escapeHtml(item.description)}</p>
            </article>`
          )
          .join('')}
      </div>

      <article class="subcard palette-note">
        <h3 class="subcard__title">${escapeHtml(ins.paletteCardTitle)}</h3>
        <p class="subcard__body">${escapeHtml(ins.paletteCardBody)}</p>
      </article>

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

export function bindInterestsEvents(
  root: HTMLElement,
  state: InterestsState,
  onRerender: () => void
): void {
  root.querySelectorAll<HTMLButtonElement>('[data-shelf-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.shelfTab as ShelfItemId | undefined;
      if (next) {
        state.activeShelf = next;
        onRerender();
      }
    });
  });
}
