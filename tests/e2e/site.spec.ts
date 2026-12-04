import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const MAIN_PAGES = ['index.html', 'story.html', 'work.html', 'interests.html', 'contact.html'];
const ALL_PAGES = [...MAIN_PAGES, '404.html'];
const FORBIDDEN_ID = ['24B', '031', '763'].join('');

async function selectLanguage(page: Page, lang: 'en' | 'ru' | 'kk'): Promise<void> {
  await page.locator('[data-lang-trigger]').click();
  await expect(page.locator('[data-lang-menu]')).toBeVisible();
  await page.locator(`[data-lang="${lang}"]`).click();
}

test.describe('Trilingual Personal Site E2E & Accessibility Suite (E2E-01 to E2E-12)', () => {
  test('E2E-01: navigates across all 5 main pages without full reload while preserving ?lang=ru', async ({
    page
  }) => {
    await page.goto('/index.html');
    await page.evaluate(() => {
      (window as Window & { __spaAlive?: boolean }).__spaAlive = true;
    });
    await selectLanguage(page, 'ru');
    await expect(page).toHaveURL(/lang=ru/);

    await page.locator('.spine-nav a[href*="story.html"]').click();
    await expect(page).toHaveURL(/story\.html\?lang=ru/);
    await expect(page.locator('h1')).toHaveText('Личная история');

    await page.locator('.spine-nav a[href*="work.html"]').click();
    await expect(page).toHaveURL(/work\.html\?lang=ru/);

    await page.locator('.spine-nav a[href*="interests.html"]').click();
    await expect(page).toHaveURL(/interests\.html\?lang=ru/);

    await page.locator('.spine-nav a[href*="contact.html"]').click();
    await expect(page).toHaveURL(/contact\.html\?lang=ru/);

    await page.locator('.spine-nav a[href*="index.html"]').click();
    await expect(page).toHaveURL(/index\.html\?lang=ru/);

    expect(
      await page.evaluate(() => (window as Window & { __spaAlive?: boolean }).__spaAlive)
    ).toBe(true);

    await page.goBack();
    await expect(page).toHaveURL(/contact\.html\?lang=ru/);
    expect(
      await page.evaluate(() => (window as Window & { __spaAlive?: boolean }).__spaAlive)
    ).toBe(true);
  });

  test('E2E-02: renders all 6 truthful Story chapters with zero private identifiers', async ({
    page
  }) => {
    await page.goto('/story.html');
    const chapters = page.locator('.chapter-card');
    await expect(chapters).toHaveCount(6);
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).toContain('Uralsk');
    expect(bodyText).toContain('Aq niet');
    expect(bodyText).toContain('Atyrau');
    expect(bodyText).toContain('CS:GO');
    expect(bodyText).toContain('KBTU');
    expect(bodyText).not.toContain(FORBIDDEN_ID);
  });

  test('E2E-03: displays Guitar Tuner, bounded startup entry, filtering, and 11 KBTU subjects', async ({
    page
  }) => {
    await page.goto('/work.html');
    await expect(page.locator('.work-card')).toHaveCount(3);
    await expect(page.locator('.subject-card')).toHaveCount(11);

    const html = await page.content();
    expect(html).not.toContain(FORBIDDEN_ID);
    expect(html).toContain('Name &amp; Links Omitted');

    await page.locator('[data-work-filter="craft"]').click();
    await expect(page.locator('[data-work-filter="craft"]')).toBeFocused();
    await expect(page.locator('.work-card')).toHaveCount(1);
    await expect(page.locator('.subject-card')).toHaveCount(0);

    await page.locator('[data-work-filter="coursework"]').click();
    await expect(page.locator('[data-work-filter="coursework"]')).toBeFocused();
    await expect(page.locator('.work-card')).toHaveCount(0);
    await expect(page.locator('.subject-card')).toHaveCount(11);
  });

  test('E2E-04: renders Off-Screen Shelf cards with SVG art and honors prefers-reduced-motion', async ({
    page
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/interests.html');

    await expect(page.locator('.shelf-card svg')).toHaveCount(5);
    await expect(page.locator('.shelf-card')).toHaveCount(6);
    await expect(page.locator('.shelf-card h2', { hasText: 'Manga' })).toBeVisible();

    const transitionDuration = await page
      .locator('.pixel-btn')
      .first()
      .evaluate((el) => Number.parseFloat(getComputedStyle(el).transitionDuration));
    expect(transitionDuration).toBeLessThanOrEqual(0.001);
  });

  test('E2E-05: switches EN -> RU -> KK in place without reload or scroll jump', async ({
    page
  }) => {
    await page.goto('/story.html');
    await page.evaluate(() => window.scrollTo(0, 320));
    const beforeY = await page.evaluate(() => window.scrollY);
    expect(beforeY).toBeGreaterThan(200);

    await selectLanguage(page, 'kk');
    await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
    await expect(page).toHaveTitle(/Ескенов Алдияр/);
    await expect(page.locator('h1')).toHaveText('Өмірбаян тараулары');

    const afterY = await page.evaluate(() => window.scrollY);
    expect(Math.abs(afterY - beforeY)).toBeLessThan(15);
  });

  test('E2E-06: restores ?lang=kk and persists chosen language in localStorage across reload', async ({
    page
  }) => {
    await page.goto('/index.html?lang=kk');
    await expect(page.locator('html')).toHaveAttribute('lang', 'kk');
    await expect(page.locator('h1')).toContainText('Алдиярмын');

    await selectLanguage(page, 'ru');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
    await expect(page.locator('h1')).toContainText('Алдияр');
  });

  test('E2E-07: fits cleanly at 375 px mobile and 1280 px desktop across all languages with zero overflow', async ({
    page
  }) => {
    for (const viewport of [
      { width: 375, height: 812 },
      { width: 1280, height: 800 }
    ]) {
      await page.setViewportSize(viewport);
      for (const path of MAIN_PAGES) {
        for (const lang of ['en', 'ru', 'kk']) {
          await page.goto(`/${path}?lang=${lang}`);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth
          );
          expect(overflow, `${path}?lang=${lang} overflowed at ${viewport.width}px`).toBeLessThanOrEqual(
            0
          );
        }
      }
    }
  });

  test('E2E-08: passes keyboard focus navigation and axe-core WCAG 2.1 AA audits across all 6 pages', async ({
    page
  }) => {
    for (const path of ALL_PAGES) {
      await page.goto(`/${path}`);
      await page.keyboard.press('Tab');
      await expect(page.locator('.skip-link')).toBeFocused();

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const severe = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(severe, `Severe axe-core issues on ${path}: ${JSON.stringify(severe)}`).toEqual([]);
    }

    // Interactive states: open language menu, and contact form with validation errors shown.
    const auditState = async (label: string): Promise<void> => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      const severe = results.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious'
      );
      expect(severe, `Severe axe-core issues in ${label}: ${JSON.stringify(severe)}`).toEqual([]);
    };

    await page.goto('/index.html?lang=kk');
    await page.locator('[data-lang-trigger]').click();
    await expect(page.locator('[data-lang-menu]')).toBeVisible();
    await expect(page.locator('[data-lang="ru"]')).toHaveAttribute('lang', 'ru');
    await auditState('open language menu');

    await page.goto('/contact.html?lang=ru');
    await page.locator('[data-contact-form] button[type="submit"]').click();
    await expect(page.locator('#contact-name')).toHaveAttribute('aria-invalid', 'true');
    await auditState('contact form errors');
  });

  test('E2E-09: displays localized contact form validation errors across EN, RU, and KK while preserving draft', async ({
    page
  }) => {
    await page.goto('/contact.html?lang=en');
    await page.fill('#contact-name', 'Al');
    await page.locator('[data-contact-form] button[type="submit"]').click();
    await expect(page.locator('[data-form-feedback]')).toContainText('Please enter a valid email');
    await expect(page.locator('#contact-email')).toHaveAttribute('aria-invalid', 'true');

    await selectLanguage(page, 'ru');
    await expect(page.locator('#contact-name')).toHaveValue('Al');
    await page.fill('#contact-name', '');
    await page.locator('[data-contact-form] button[type="submit"]').click();
    await expect(page.locator('[data-form-feedback]')).toContainText('Пожалуйста, укажите имя');

    await selectLanguage(page, 'kk');
    await page.locator('[data-contact-form] button[type="submit"]').click();
    await expect(page.locator('[data-form-feedback]')).toContainText('Атыңызды енгізіңіз');
  });

  test('E2E-10: prepares safe mailto link and enforces rel=noopener noreferrer on external GitHub link', async ({
    page
  }) => {
    await page.goto('/contact.html?lang=en');
    await page.fill('#contact-name', 'Timur');
    await page.fill('#contact-email', 'timur@example.com');
    await page.fill('#contact-message', 'Hi Aldiyar, testing the contact draft workflow.');
    await page.locator('[data-contact-form] button[type="submit"]').click();

    const mailtoLink = page.locator('[data-form-feedback] a');
    await expect(mailtoLink).toHaveAttribute('href', /^mailto:eskenoval14@gmail\.com\?/);
    await expect(page.locator('a[href*="github.com/sawayaka143"]')).toHaveAttribute(
      'rel',
      'noopener noreferrer'
    );
  });

  test('E2E-11: renders trilingual custom 404 screen with working return link to Home', async ({
    page
  }) => {
    await page.goto('/404.html?lang=kk');
    await expect(page.locator('h1')).toContainText('Алқап шетінен');
    // The 404 page uses <base href="/">; the skip link must still stay on this page and focus <main>.
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/404\.html\?lang=kk$/);
    await expect(page.locator('#main-content')).toBeFocused();
    await page.locator('a[href*="index.html"]').first().click();
    await expect(page).toHaveURL(/index\.html\?lang=kk/);
  });

  test('E2E-12: neutralizes HTML/script payloads typed into contact form inputs', async ({ page }) => {
    let dialogTriggered = false;
    page.on('dialog', () => {
      dialogTriggered = true;
    });

    await page.goto('/contact.html?lang=en');
    await page.fill('#contact-name', '<img src=x onerror=alert(1)>');
    await page.fill('#contact-email', 'bad');
    await page.fill('#contact-message', '<script>alert(1)</script>');
    await page.locator('[data-contact-form] button[type="submit"]').click();

    await expect(page.locator('[data-form-feedback]')).toHaveAttribute('role', 'alert');

    // Valid email, so the payload survives validation; a language switch then re-renders the
    // draft into value="" attributes and the textarea, the paths an injection would target.
    await page.fill('#contact-email', 'visitor@example.com');
    await page.locator('[data-contact-form] button[type="submit"]').click();
    await selectLanguage(page, 'kk');
    await expect(page.locator('#contact-name')).toHaveValue('<img src=x onerror=alert(1)>');
    await expect(page.locator('#contact-message')).toHaveValue('<script>alert(1)</script>');
    await expect(page.locator('[data-contact-form] img, [data-contact-form] script')).toHaveCount(0);
    const mailtoHrefs = await page
      .locator('a[href^="mailto:"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
    for (const href of mailtoHrefs) {
      expect(href).not.toMatch(/[<>]/);
    }
    expect(dialogTriggered).toBe(false);
  });

  test('E2E-13: isolates top-right language dropdown, locks hero card heights, shows Click me cue, and runs typewriter', async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/index.html?lang=en');

    await expect(page.locator('.cartridge-spine .lang-dropdown')).toHaveCount(0);
    await expect(page.locator('.spine-nav__link')).toHaveCount(5);

    const langBox = await page.locator('.lang-dropdown').boundingBox();
    const spineBox = await page.locator('.cartridge-spine').boundingBox();
    expect(langBox).not.toBeNull();
    expect(spineBox).not.toBeNull();
    expect(langBox!.x).toBeGreaterThan(spineBox!.x + spineBox!.width);

    // Dropdown toggles open and closes cleanly on Escape
    await page.locator('[data-lang-trigger]').click();
    await expect(page.locator('[data-lang-menu]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-lang-menu]')).toBeHidden();
    await expect(page.locator('[data-lang-trigger]')).toBeFocused();

    await expect(page.locator('.cat-bubble')).toHaveText('Click me');

    const noteBoxBefore = await page.locator('[data-home-note]').boundingBox();
    const stageBefore = await page.locator('[data-cat-stage]').boundingBox();

    // Clicking the Home Note box while typing completes the line immediately
    await page.locator('[data-home-note]').click();
    await expect(page.locator('[data-home-note-cursor]')).toBeHidden();

    // Advance to the next note and verify heights stay fixed
    await page.locator('[data-next-note]').click();
    await page.locator('[data-cat-stage]').click();
    await expect(page.locator('.cat-bubble')).toHaveText('Zzz');

    const noteBoxAfter = await page.locator('[data-home-note]').boundingBox();
    const stageAfter = await page.locator('[data-cat-stage]').boundingBox();
    expect(Math.abs(noteBoxAfter!.height - noteBoxBefore!.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(stageAfter!.height - stageBefore!.height)).toBeLessThanOrEqual(1);

    // Narrower viewport keeps language dropdown above the nav card with no overlap
    await page.setViewportSize({ width: 1280, height: 800 });
    const narrowLang = await page.locator('.lang-dropdown').boundingBox();
    const narrowSpine = await page.locator('.cartridge-spine').boundingBox();
    expect(narrowLang!.y + narrowLang!.height).toBeLessThanOrEqual(narrowSpine!.y);

    // Mobile keeps language dropdown visible above the top nav bar
    await page.setViewportSize({ width: 375, height: 812 });
    await expect(page.locator('[data-lang-trigger]')).toBeVisible();
    const mobileLang = await page.locator('.lang-dropdown').boundingBox();
    const mobileSpine = await page.locator('.cartridge-spine').boundingBox();
    expect(mobileLang!.y + mobileLang!.height).toBeLessThanOrEqual(mobileSpine!.y);
  });
});
