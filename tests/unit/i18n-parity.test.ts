import { describe, expect, it } from 'vitest';
import en from '../../src/locales/en.json';
import kk from '../../src/locales/kk.json';
import ru from '../../src/locales/ru.json';

function collectLeafPaths(value: unknown, prefix = ''): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectLeafPaths(item, `${prefix}[${index}]`));
  }
  if (value !== null && typeof value === 'object') {
    return Object.keys(value)
      .sort()
      .flatMap((key) =>
        collectLeafPaths((value as Record<string, unknown>)[key], prefix ? `${prefix}.${key}` : key)
      );
  }
  return [prefix];
}

function collectStringValues(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStringValues);
  if (value !== null && typeof value === 'object') {
    return Object.values(value).flatMap(collectStringValues);
  }
  return [];
}

describe('Trilingual locale parity and encoding (UT-01, UT-02)', () => {
  it('UT-01: maintains 100% recursive key parity across EN, RU, and KK with no empty strings', () => {
    const enKeys = collectLeafPaths(en);
    const ruKeys = collectLeafPaths(ru);
    const kkKeys = collectLeafPaths(kk);

    expect(ruKeys).toEqual(enKeys);
    expect(kkKeys).toEqual(enKeys);

    for (const bundle of [en, ru, kk]) {
      const strings = collectStringValues(bundle);
      expect(strings.every((s) => s.trim().length > 0)).toBe(true);
    }
  });

  it('UT-02: includes native Kazakh Cyrillic characters and all 11 confirmed KBTU subjects in all locales', () => {
    const kkAllText = collectStringValues(kk).join(' ');
    expect(kkAllText).toMatch(/[ӘҒҚҢӨҰҮҺІәғқңөұүһі]/);

    expect(en.work.subjects).toHaveLength(11);
    expect(ru.work.subjects).toHaveLength(11);
    expect(kk.work.subjects).toHaveLength(11);

    const expectedSubjectIds = [
      'oop',
      'ads',
      'db',
      'se',
      'web',
      'stats',
      'langs',
      'arch',
      'cyber',
      'bis',
      'discrete'
    ];
    expect(en.work.subjects.map((s) => s.id)).toEqual(expectedSubjectIds);
    expect(ru.work.subjects.map((s) => s.id)).toEqual(expectedSubjectIds);
    expect(kk.work.subjects.map((s) => s.id)).toEqual(expectedSubjectIds);
  });

  it('UT-08: keeps non-translatable values (email, URLs, hrefs, ids, enums) identical across locales', () => {
    const pick = (bundle: typeof en) => ({
      emailValue: bundle.contact.emailValue,
      githubUrl: bundle.contact.githubUrl,
      githubHandle: bundle.contact.githubHandle,
      highlightHrefs: bundle.home.highlights.map((item) => item.href),
      chapterIds: bundle.story.chapters.map((chapter) => chapter.id),
      entries: bundle.work.entries.map((entry) => [entry.id, entry.category, entry.privacyBadge]),
      subjectIds: bundle.work.subjects.map((subject) => subject.id)
    });

    expect(pick(ru)).toEqual(pick(en));
    expect(pick(kk)).toEqual(pick(en));
  });
});
