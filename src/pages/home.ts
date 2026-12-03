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
import {
  advanceHomeNote,
  type HomeState,
  interactWithCat,
  resolveHomeNote
} from './homeState';

let activeTypewriter: TypewriterHandle | null = null;

export function renderHomePage(
  dict: LocaleDictionary,
  state: HomeState
): string {
  const h = dict.home;
  const note = resolveHomeNote(dict, state);
  const isSpecialNote = state.activeNote.kind !== 'normal';
  const showInstant = state.revealedNoteText === note || prefersReducedMotion();
  if (showInstant) {
    state.revealedNoteText = note;
  }

  const noteTextHtml = showInstant
    ? `<p class="home-note__text" data-home-note-text>${escapeHtml(note)}</p>`
    : `<p class="home-note__text" data-home-note-text><span class="sr-only">${escapeHtml(note)}</span><span data-home-note-typed aria-hidden="true"></span><span class="home-note__cursor" data-home-note-cursor aria-hidden="true">▌</span></p>`;

  const reactionCopy = state.catReaction ? h.catReactions[state.catReaction] : null;
  const catBubbleText = reactionCopy?.bubble ?? (!state.catTouched ? h.catPrompt : null);

  return `
    <section class="panel panel--hero">
      <div class="hero-copy">
        <h1>${escapeHtml(h.greeting)}</h1>
        <p class="lead">${escapeHtml(h.intro)}</p>

        <div class="home-note ${isSpecialNote ? 'is-special' : ''}" data-home-note>
          ${noteTextHtml}
          <div class="home-note__actions">
            <button type="button" class="pixel-btn pixel-btn--small" data-next-note>
              ${escapeHtml(h.nextNoteLabel)}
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

      <aside class="hero-companion" aria-label="${escapeHtml(h.companionStageLabel)}">
        ${
          catBubbleText
            ? `<span class="cat-bubble ${!state.catReaction ? 'cat-bubble--prompt' : ''}" aria-hidden="true">${escapeHtml(catBubbleText)}</span>`
            : ''
        }
        <span class="sr-only" aria-live="polite" data-cat-status>${
          reactionCopy ? escapeHtml(reactionCopy.status) : ''
        }</span>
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

    <section class="panel" aria-label="${escapeHtml(h.snapshotAriaLabel)}">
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

  const note = resolveHomeNote(dict, state);
  const typedEl = root.querySelector<HTMLElement>('[data-home-note-typed]');
  const cursorEl = root.querySelector<HTMLElement>('[data-home-note-cursor]');
  if (typedEl && state.revealedNoteText !== note) {
    activeTypewriter = startTypewriter({
      typedEl,
      cursorEl,
      fullText: note,
      onComplete: () => {
        state.revealedNoteText = note;
      }
    });
  }

  const triggerNextNote = (restoreSelector?: string): void => {
    activeTypewriter?.cancel();
    activeTypewriter = null;
    state.revealedNoteText = null;
    advanceHomeNote(state, dict);
    onRerender(restoreSelector);
  };

  root.querySelector('[data-home-note]')?.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('[data-next-note]')) return;

    if (activeTypewriter && !activeTypewriter.isDone()) {
      activeTypewriter.finish();
      return;
    }

    triggerNextNote();
  });

  root.querySelector('[data-next-note]')?.addEventListener('click', () => {
    triggerNextNote('[data-next-note]');
  });

  root.querySelector('[data-cat-stage]')?.addEventListener('click', () => {
    if (activeTypewriter && !activeTypewriter.isDone()) {
      activeTypewriter.finish();
    }
    interactWithCat(state);
    onRerender('[data-cat-stage]');
  });
}
