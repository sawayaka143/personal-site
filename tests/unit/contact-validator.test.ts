import { describe, expect, it } from 'vitest';
import {
  buildMailtoUri,
  buildPlainTextDraft,
  validateContactForm
} from '../../src/contact/validator';
import { getDictionary } from '../../src/i18n/engine';
import { escapeHtml } from '../../src/utils/html';

describe('Contact validation and XSS escaping (UT-04, UT-05)', () => {
  it('UT-04: returns localized validation errors across EN, RU, and KK', () => {
    const invalidInput = { name: 'A', email: 'not-an-email', message: 'hi' };

    for (const code of ['en', 'ru', 'kk'] as const) {
      const dict = getDictionary(code);
      const res = validateContactForm(invalidInput, dict);
      expect(res.valid).toBe(false);
      expect(res.errors).toEqual([
        dict.contact.validation.nameRequired,
        dict.contact.validation.emailInvalid,
        dict.contact.validation.messageShort
      ]);
    }
  });

  it('UT-05: builds safe mailto draft, plain text draft, and escapes HTML XSS payloads', () => {
    const dict = getDictionary('en');
    const valid = validateContactForm(
      {
        name: '  Aruzhan  ',
        email: 'aruzhan@example.com',
        message: 'Hello Aldiyar, loved your pixel Guitar Tuner project!'
      },
      dict
    );

    expect(valid.valid).toBe(true);
    const uri = buildMailtoUri(valid.normalized, dict);
    expect(uri.startsWith('mailto:eskenoval14@gmail.com?subject=')).toBe(true);
    expect(buildPlainTextDraft(valid.normalized, dict)).toContain('From: Aruzhan <aruzhan@example.com>');

    const escaped = escapeHtml('<script>alert("xss")</script> & \'quote\'');
    expect(escaped).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;quote&#39;');
  });
});
