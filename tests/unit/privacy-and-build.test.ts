import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const SITE_ROOT = resolve(__dirname, '../..');
const FORBIDDEN_PATTERNS = [
  ['24B', '031', '763'].join(''),
  'lorem ipsum',
  'pinterest.com',
  'Yui.jpg'
];

// Kazakhstan phone numbers in +7 / 8 formats (for example +7 701 123 45 67 or 8-701-1234567).
const PHONE_PATTERN = /(?:\+7|\b8)[\s-]?\(?7\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}\b/;
const TEXT_FILE = /\.(ts|json|scss|html|js|css|svg|txt|md)$/;

function walkFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const name of entries) {
    const full = join(dir, name);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      files.push(...walkFiles(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

describe('Public Boundary leak check and build output verification (UT-06, UT-07)', () => {
  it('UT-06: exposes zero private identifiers, placeholder strings, or Pinterest links in src/', () => {
    const srcFiles = walkFiles(join(SITE_ROOT, 'src'));
    for (const file of srcFiles) {
      const content = readFileSync(file, 'utf8').toLowerCase();
      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(content, `Unexpected pattern "${pattern}" in ${file}`).not.toContain(
          pattern.toLowerCase()
        );
      }
      if (TEXT_FILE.test(file)) {
        expect(content, `Phone-number-like string in ${file}`).not.toMatch(PHONE_PATTERN);
      }
    }

    // The repository itself is public, so its docs and HTML entries must not carry the ID either.
    const repoDocs = [
      ...readdirSync(SITE_ROOT)
        .filter((name) => /\.(md|html)$/.test(name))
        .map((name) => join(SITE_ROOT, name)),
      ...walkFiles(join(SITE_ROOT, 'docs'))
    ];
    for (const file of repoDocs) {
      const content = readFileSync(file, 'utf8');
      expect(content, `Student ID in public repository file ${file}`).not.toContain(
        FORBIDDEN_PATTERNS[0]
      );
      expect(content, `Phone-number-like string in ${file}`).not.toMatch(PHONE_PATTERN);
    }
  });

  it('UT-07: builds all 6 HTML entry files under dist/ under 250 KB gzipped and leak-free', () => {
    const distDir = join(SITE_ROOT, 'dist');
    const requiredHtml = [
      'index.html',
      'story.html',
      'work.html',
      'interests.html',
      'contact.html',
      '404.html'
    ];
    for (const htmlFile of requiredHtml) {
      expect(statSync(join(distDir, htmlFile)).isFile()).toBe(true);
    }

    const distFiles = walkFiles(distDir);
    let totalGzippedBytes = 0;
    for (const file of distFiles) {
      const buf = readFileSync(file);
      totalGzippedBytes += gzipSync(buf).length;
      const text = buf.toString('utf8').toLowerCase();
      for (const pattern of FORBIDDEN_PATTERNS) {
        expect(text, `Unexpected pattern "${pattern}" in built file ${file}`).not.toContain(
          pattern.toLowerCase()
        );
      }
      if (TEXT_FILE.test(file)) {
        expect(text, `Phone-number-like string in built file ${file}`).not.toMatch(PHONE_PATTERN);
      }
    }

    expect(totalGzippedBytes).toBeLessThan(250 * 1024);
  });
});
