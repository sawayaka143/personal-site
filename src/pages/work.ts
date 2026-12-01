import { pixelPhoneTunerSvg } from '../art/pixelSprites';
import { buildLocalizedHref } from '../i18n/engine';
import type { LocaleDictionary, WorkCategory } from '../types';
import { escapeHtml } from '../utils/html';

export interface WorkState {
  filter: WorkCategory;
}

const FILTER_ORDER: readonly WorkCategory[] = ['all', 'mobile', 'craft', 'coursework'];

export function renderWorkPage(dict: LocaleDictionary, state: WorkState): string {
  const w = dict.work;
  const visibleEntries =
    state.filter === 'all'
      ? w.entries
      : state.filter === 'coursework'
        ? []
        : w.entries.filter((entry) => entry.category === state.filter);
  const showSubjects = state.filter === 'all' || state.filter === 'coursework';

  const filterButtons = FILTER_ORDER.map((cat) => {
    const active = state.filter === cat;
    return `<button
      type="button"
      class="filter-btn ${active ? 'is-active' : ''}"
      data-work-filter="${cat}"
      aria-pressed="${active}"
    >${escapeHtml(w.filterLabels[cat])}</button>`;
  }).join('');

  return `
    <section class="panel">
      <div class="work-header">
        <div>
          <span class="eyebrow">${escapeHtml(dict.meta.university)}</span>
          <h1>${escapeHtml(w.heading)}</h1>
          <p class="lead">${escapeHtml(w.subheading)}</p>
        </div>
        <div class="work-icon-box" aria-hidden="true">
          ${pixelPhoneTunerSvg()}
        </div>
      </div>

      <div class="filter-bar" role="group" aria-label="${escapeHtml(w.filterGroupLabel)}">
        ${filterButtons}
      </div>

      ${
        visibleEntries.length > 0
          ? `<div class="cards-grid cards-grid--2">
              ${visibleEntries
                .map(
                  (entry) => `
                  <article class="subcard subcard--white work-card">
                    <div class="work-card__top">
                      <span class="pill-badge ${
                        entry.privacyBadge === 'omitted' ? 'pill-badge--alt' : ''
                      }">${escapeHtml(entry.privacyLabel)}</span>
                      <span class="work-card__badge">${escapeHtml(entry.badge)}</span>
                    </div>
                    <h2 class="subcard__title">${escapeHtml(entry.title)}</h2>
                    <p class="subcard__body">${escapeHtml(entry.summary)}</p>
                    <p class="work-card__detail">${escapeHtml(entry.detail)}</p>
                    <ul class="tag-list">
                      ${entry.stack.map((tech) => `<li>${escapeHtml(tech)}</li>`).join('')}
                    </ul>
                  </article>`
                )
                .join('')}
            </div>`
          : ''
      }
    </section>

    ${
      showSubjects
        ? `<section class="panel">
            <h2 class="section-heading">${escapeHtml(w.subjectsHeading)}</h2>
            <p class="section-sub">${escapeHtml(w.subjectsSubheading)}</p>
            <p class="section-note">${escapeHtml(w.subjectsNote)}</p>

            <div class="subjects-grid">
              ${w.subjects
                .map(
                  (subj, index) => `
                  <article class="subcard subject-card">
                    <div class="subject-card__top">
                      <span class="pill-badge">${String(index + 1).padStart(2, '0')}</span>
                      <span class="subject-card__area">${escapeHtml(subj.area)}</span>
                    </div>
                    <h3 class="subject-card__name">${escapeHtml(subj.name)}</h3>
                    <p class="subcard__body">${escapeHtml(subj.summary)}</p>
                  </article>`
                )
                .join('')}
            </div>
          </section>`
        : ''
    }

    <section class="panel">
      <div class="page-pager">
        <a class="pixel-btn" href="${escapeHtml(buildLocalizedHref('./story.html', dict.code))}">
          ${escapeHtml(w.prevLinkLabel)}
        </a>
        <a class="pixel-btn pixel-btn--primary" href="${escapeHtml(buildLocalizedHref('./interests.html', dict.code))}">
          ${escapeHtml(w.nextLinkLabel)}
        </a>
      </div>
    </section>
  `;
}

export function bindWorkEvents(
  root: HTMLElement,
  state: WorkState,
  onRerender: (restoreSelector?: string) => void
): void {
  root.querySelectorAll<HTMLButtonElement>('[data-work-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.workFilter as WorkCategory | undefined;
      if (next) {
        state.filter = next;
        onRerender(`[data-work-filter="${next}"]`);
      }
    });
  });
}
