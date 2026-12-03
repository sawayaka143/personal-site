import { buildLocalizedHref } from '../i18n/engine';
import type { LocaleDictionary } from '../types';
import { escapeHtml } from '../utils/html';

export function renderStoryPage(dict: LocaleDictionary): string {
  const s = dict.story;

  return `
    <section class="panel">
      <span class="eyebrow">${escapeHtml(dict.meta.school)} · ${escapeHtml(dict.meta.university)}</span>
      <h1>${escapeHtml(s.heading)}</h1>
      <p class="lead">${escapeHtml(s.subheading)}</p>

      <ol class="route-rail" aria-label="${escapeHtml(s.overviewAriaLabel)}">
        ${s.routeSteps
          .map((step, idx) => {
            const chapterId = s.chapters[idx]?.id;
            const label = `${idx + 1}. ${step}`;
            return chapterId
              ? `<li><a class="route-rail__link" href="#chapter-${escapeHtml(chapterId)}">${escapeHtml(label)}</a></li>`
              : `<li class="route-rail__link">${escapeHtml(label)}</li>`;
          })
          .join('')}
      </ol>
    </section>

    <section class="panel" aria-label="${escapeHtml(s.chaptersAriaLabel)}">
      <div class="chapter-list">
        ${s.chapters
          .map(
            (ch) => `
            <article class="subcard chapter-card" id="chapter-${escapeHtml(ch.id)}">
              <div class="chapter-card__meta">
                <span class="pill-badge">${escapeHtml(ch.era)}</span>
                <span class="pill-badge pill-badge--alt">${escapeHtml(ch.tag)}</span>
              </div>
              <h2 class="chapter-card__title">${escapeHtml(ch.title)}</h2>
              <p class="chapter-card__summary">${escapeHtml(ch.summary)}</p>
              <p class="chapter-card__detail">${escapeHtml(ch.detail)}</p>
            </article>`
          )
          .join('')}
      </div>

      <div class="page-pager">
        <a class="pixel-btn" href="${escapeHtml(buildLocalizedHref('./index.html', dict.code))}">
          ${escapeHtml(s.prevLinkLabel)}
        </a>
        <a class="pixel-btn pixel-btn--primary" href="${escapeHtml(buildLocalizedHref('./work.html', dict.code))}">
          ${escapeHtml(s.nextLinkLabel)}
        </a>
      </div>
    </section>
  `;
}
