import { pixelMeadowCatSvg, pixelOakTreeSvg } from '../art/pixelSprites';
import { buildLocalizedHref } from '../i18n/engine';
import type { BiomeMode, LocaleDictionary } from '../types';
import { escapeHtml } from '../utils/html';

export interface HomeState {
  quoteIndex: number;
}

export function renderHomePage(
  dict: LocaleDictionary,
  biome: BiomeMode,
  state: HomeState
): string {
  const h = dict.home;
  const quote = h.quotes[state.quoteIndex % h.quotes.length] ?? h.quotes[0];
  const biomeLabel = biome === 'lavender' ? dict.nav.biomeLavender : dict.nav.biomeMeadow;
  const companionSvg = biome === 'lavender' ? pixelMeadowCatSvg() : pixelOakTreeSvg();

  return `
    <section class="panel panel--hero">
      <div class="hero-copy">
        <span class="eyebrow">${escapeHtml(h.eyebrow)}</span>
        <h1>${escapeHtml(h.greeting)}</h1>
        <p class="lead">${escapeHtml(h.intro)}</p>

        <div class="quote-box">
          <p class="quote-box__text">${escapeHtml(quote)}</p>
          <button type="button" class="pixel-btn pixel-btn--small" data-next-quote>
            ${escapeHtml(h.nextQuoteLabel)}
          </button>
        </div>

        <div class="cta-row">
          <a class="pixel-btn pixel-btn--primary" href="${escapeHtml(buildLocalizedHref('./story.html', dict.code))}">
            ${escapeHtml(h.ctaPrimary)}
          </a>
          <a class="pixel-btn" href="${escapeHtml(buildLocalizedHref('./work.html', dict.code))}">
            ${escapeHtml(h.ctaSecondary)}
          </a>
        </div>
      </div>

      <div class="hero-companion">
        ${companionSvg}
        <span class="hero-companion__label">${escapeHtml(h.biomeCardLabel)}: ${escapeHtml(biomeLabel)}</span>
      </div>
    </section>

    <section class="panel" aria-label="Snapshot">
      <div class="stats-grid">
        ${h.stats
          .map(
            (st) => `
            <article class="subcard">
              <p class="subcard__kicker">${escapeHtml(st.label)}</p>
              <h2 class="subcard__title">${escapeHtml(st.value)}</h2>
              <p class="subcard__body">${escapeHtml(st.note)}</p>
            </article>`
          )
          .join('')}
      </div>
    </section>

    <section class="panel">
      <h2 class="section-heading">${escapeHtml(h.highlightsHeading)}</h2>
      <div class="cards-grid cards-grid--2">
        ${h.highlights
          .map(
            (item) => `
            <article class="subcard subcard--white">
              <span class="pill-badge">${escapeHtml(item.badge)}</span>
              <h3 class="subcard__title">${escapeHtml(item.title)}</h3>
              <p class="subcard__body">${escapeHtml(item.summary)}</p>
              <a class="pixel-btn pixel-btn--small" href="${escapeHtml(buildLocalizedHref(item.href, dict.code))}">
                ${escapeHtml(item.actionLabel)}
              </a>
            </article>`
          )
          .join('')}
      </div>
    </section>
  `;
}

export function bindHomeEvents(
  root: HTMLElement,
  dict: LocaleDictionary,
  state: HomeState,
  onRerender: () => void
): void {
  root.querySelector('[data-next-quote]')?.addEventListener('click', () => {
    state.quoteIndex = (state.quoteIndex + 1) % dict.home.quotes.length;
    onRerender();
  });
}
