import {
  pixelCozyCatSvg,
  pixelGuitarSvg,
  pixelMangaSvg,
  pixelSketchbookSvg
} from '../art/pixelSprites';
import { buildLocalizedHref } from '../i18n/engine';
import type { LocaleDictionary } from '../types';
import { escapeHtml } from '../utils/html';
import {
  prefersReducedMotion,
  startTypewriter,
  type TypewriterHandle
} from '../utils/typewriter';

export type NoteKind = 'normal' | 'milestone' | 'rare' | 'ultra';

export interface HomeState {
  quoteIndex: number;
  clickCount: number;
  activeNoteKind: NoteKind;
  activeMilestoneKey: string | null;
  activeRareIndex: number | null;
  twilightSky: boolean;
  catReaction: string | null;
  catTouched: boolean;
  revealedNoteText: string | null;
}

const CAT_REACTIONS = ['Zzz', '♪', '♥'] as const;
let activeTypewriter: TypewriterHandle | null = null;

export function createInitialHomeState(): HomeState {
  return {
    quoteIndex: 0,
    clickCount: 0,
    activeNoteKind: 'normal',
    activeMilestoneKey: null,
    activeRareIndex: null,
    twilightSky: false,
    catReaction: null,
    catTouched: false,
    revealedNoteText: null
  };
}

export function resolveHomeQuote(dict: LocaleDictionary, state: HomeState): string {
  const h = dict.home;
  if (state.activeNoteKind === 'ultra') {
    return h.ultraRareNote;
  }
  if (state.activeNoteKind === 'milestone' && state.activeMilestoneKey) {
    return h.milestoneNotes[state.activeMilestoneKey] ?? h.quotes[state.quoteIndex % h.quotes.length] ?? '';
  }
  if (state.activeNoteKind === 'rare' && state.activeRareIndex !== null && h.rareNotes.length > 0) {
    return h.rareNotes[state.activeRareIndex % h.rareNotes.length] ?? h.quotes[0] ?? '';
  }
  return h.quotes[state.quoteIndex % h.quotes.length] ?? h.quotes[0] ?? '';
}

export function advanceHomeNote(
  state: HomeState,
  dict: LocaleDictionary,
  rng: () => number = Math.random
): void {
  const h = dict.home;
  state.clickCount += 1;

  const milestoneKey = String(state.clickCount);
  if (Object.prototype.hasOwnProperty.call(h.milestoneNotes, milestoneKey)) {
    state.activeNoteKind = 'milestone';
    state.activeMilestoneKey = milestoneKey;
    state.activeRareIndex = null;
    state.catReaction = state.clickCount >= 30 ? '★' : '?';
    if (state.clickCount >= 30) {
      state.twilightSky = true;
    }
    return;
  }

  if (state.clickCount >= 2) {
    const roll = rng();
    if (roll < 1 / 32) {
      state.activeNoteKind = 'ultra';
      state.activeMilestoneKey = null;
      state.activeRareIndex = null;
      state.twilightSky = true;
      state.catReaction = '★';
      return;
    }
    if (roll < 1 / 32 + 1 / 16 && h.rareNotes.length > 0) {
      state.activeNoteKind = 'rare';
      state.activeMilestoneKey = null;
      state.activeRareIndex = Math.floor(rng() * h.rareNotes.length);
      state.catReaction = '♪';
      return;
    }
  }

  state.quoteIndex = (state.quoteIndex + 1) % h.quotes.length;
  state.activeNoteKind = 'normal';
  state.activeMilestoneKey = null;
  state.activeRareIndex = null;
  state.catReaction = null;
}

export function interactWithCat(
  state: HomeState,
  rng: () => number = Math.random
): void {
  state.catTouched = true;
  const idx = state.catReaction
    ? CAT_REACTIONS.indexOf(state.catReaction as (typeof CAT_REACTIONS)[number])
    : -1;
  if (idx === -1) {
    state.catReaction = CAT_REACTIONS[0];
  } else {
    state.catReaction =
      idx + 1 < CAT_REACTIONS.length ? (CAT_REACTIONS[idx + 1] ?? null) : null;
  }

  if (rng() < 1 / 16) {
    state.twilightSky = !state.twilightSky;
  }
}

export function renderHomePage(
  dict: LocaleDictionary,
  state: HomeState
): string {
  const h = dict.home;
  const quote = resolveHomeQuote(dict, state);
  const isSpecialNote = state.activeNoteKind !== 'normal';
  const showInstant = state.revealedNoteText === quote || prefersReducedMotion();
  if (showInstant) {
    state.revealedNoteText = quote;
  }

  const quoteTextHtml = showInstant
    ? `<p class="quote-box__text" data-quote-text>${escapeHtml(quote)}</p>`
    : `<p class="quote-box__text" data-quote-text><span class="sr-only">${escapeHtml(quote)}</span><span data-quote-typed aria-hidden="true"></span><span class="quote-box__cursor" data-quote-cursor aria-hidden="true">▌</span></p>`;

  const catBubbleText = state.catReaction ?? (!state.catTouched ? h.catPrompt : null);

  return `
    <section class="panel panel--hero">
      <div class="hero-copy">
        <h1>${escapeHtml(h.greeting)}</h1>
        <p class="lead">${escapeHtml(h.intro)}</p>

        <div class="quote-box ${isSpecialNote ? 'is-special' : ''}" data-quote-box>
          ${quoteTextHtml}
          <div class="quote-box__actions">
            <button type="button" class="pixel-btn pixel-btn--small" data-next-quote>
              ${escapeHtml(h.nextQuoteLabel)}
            </button>
          </div>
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

      <aside class="hero-companion" aria-label="${escapeHtml(dict.nav.biomeLavender)}">
        ${
          catBubbleText
            ? `<span class="cat-bubble ${!state.catReaction ? 'cat-bubble--prompt' : ''}" aria-hidden="true">${escapeHtml(catBubbleText)}</span>`
            : ''
        }
        <button
          type="button"
          class="hero-companion__stage ${state.twilightSky ? 'is-twilight' : ''}"
          data-cat-stage
          aria-label="${escapeHtml(h.catButtonLabel)}"
        >
          <span class="hero-companion__scene" aria-hidden="true">
            ${pixelSketchbookSvg('pixel-sprite pixel-sprite--prop pixel-sprite--prop-left')}
            ${pixelCozyCatSvg('pixel-sprite pixel-sprite--hero-cat')}
            ${pixelGuitarSvg('pixel-sprite pixel-sprite--prop pixel-sprite--prop-guitar')}
            ${pixelMangaSvg('pixel-sprite pixel-sprite--prop pixel-sprite--prop-right')}
          </span>
        </button>
      </aside>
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
  onRerender: (restoreSelector?: string) => void
): void {
  activeTypewriter?.cancel();
  activeTypewriter = null;

  const quote = resolveHomeQuote(dict, state);
  const typedEl = root.querySelector<HTMLElement>('[data-quote-typed]');
  const cursorEl = root.querySelector<HTMLElement>('[data-quote-cursor]');
  if (typedEl && state.revealedNoteText !== quote) {
    activeTypewriter = startTypewriter({
      typedEl,
      cursorEl,
      fullText: quote,
      onComplete: () => {
        state.revealedNoteText = quote;
      }
    });
  }

  root.querySelector('[data-quote-box]')?.addEventListener('click', (event) => {
    const selection = typeof window !== 'undefined' ? window.getSelection()?.toString().trim() : '';
    if (selection) {
      return;
    }
    const clickedButton =
      event.target instanceof Element && Boolean(event.target.closest('[data-next-quote]'));

    if (!clickedButton && activeTypewriter && !activeTypewriter.isDone()) {
      activeTypewriter.finish();
      return;
    }

    activeTypewriter?.cancel();
    activeTypewriter = null;
    state.revealedNoteText = null;
    advanceHomeNote(state, dict);
    onRerender(clickedButton ? '[data-next-quote]' : undefined);
  });

  root.querySelector('[data-cat-stage]')?.addEventListener('click', () => {
    if (activeTypewriter && !activeTypewriter.isDone()) {
      activeTypewriter.finish();
    }
    interactWithCat(state);
    onRerender('[data-cat-stage]');
  });
}
