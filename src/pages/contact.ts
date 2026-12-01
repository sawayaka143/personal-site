import {
  buildMailtoUri,
  buildPlainTextDraft,
  type ContactInput,
  validateContactForm
} from '../contact/validator';
import { buildLocalizedHref } from '../i18n/engine';
import type { LocaleDictionary } from '../types';
import { escapeHtml } from '../utils/html';

export function renderContactPage(dict: LocaleDictionary, draft: ContactInput): string {
  const c = dict.contact;

  return `
    <section class="panel">
      <h1>${escapeHtml(c.heading)}</h1>
      <p class="lead">${escapeHtml(c.subheading)}</p>

      <div class="contact-grid">
        <div class="subcard">
          <h2 class="section-heading">${escapeHtml(c.channelsHeading)}</h2>
          <dl class="channel-list">
            <dt>${escapeHtml(c.emailLabel)}</dt>
            <dd><a href="mailto:${escapeHtml(c.emailValue)}">${escapeHtml(c.emailValue)}</a></dd>
            <dt>${escapeHtml(c.githubLabel)}</dt>
            <dd>
              <a href="${escapeHtml(c.githubUrl)}" target="_blank" rel="noopener noreferrer">
                ${escapeHtml(c.githubUrl)}
              </a>
            </dd>
          </dl>

          <h3 class="subcard__title">${escapeHtml(c.privacyHeading)}</h3>
          <p class="subcard__body">${escapeHtml(c.privacyStatement)}</p>
        </div>

        <form class="subcard subcard--white contact-form" data-contact-form novalidate>
          <h2 class="section-heading">${escapeHtml(c.formHeading)}</h2>

          <label for="contact-name">
            <span>${escapeHtml(c.nameLabel)}</span>
            <input
              id="contact-name"
              name="name"
              type="text"
              autocomplete="name"
              value="${escapeHtml(draft.name)}"
              placeholder="${escapeHtml(c.namePlaceholder)}"
              aria-describedby="error-name"
              required
            />
            <span class="field-error" id="error-name" data-field-error="name" aria-live="polite"></span>
          </label>

          <label for="contact-email">
            <span>${escapeHtml(c.emailInputLabel)}</span>
            <input
              id="contact-email"
              name="email"
              type="email"
              autocomplete="email"
              value="${escapeHtml(draft.email)}"
              placeholder="${escapeHtml(c.emailPlaceholder)}"
              aria-describedby="error-email"
              required
            />
            <span class="field-error" id="error-email" data-field-error="email" aria-live="polite"></span>
          </label>

          <label for="contact-message">
            <span>${escapeHtml(c.messageLabel)}</span>
            <textarea
              id="contact-message"
              name="message"
              rows="4"
              placeholder="${escapeHtml(c.messagePlaceholder)}"
              aria-describedby="error-message"
              required
            >${escapeHtml(draft.message)}</textarea>
            <span class="field-error" id="error-message" data-field-error="message" aria-live="polite"></span>
          </label>

          <div class="form-actions">
            <button type="submit" class="pixel-btn pixel-btn--primary">
              ${escapeHtml(c.submitLabel)}
            </button>
            <button type="button" class="pixel-btn" data-copy-draft>
              ${escapeHtml(c.copyLabel)}
            </button>
          </div>

          <div
            class="form-feedback"
            data-form-feedback
            role="status"
            aria-live="polite"
          ></div>
        </form>
      </div>
    </section>

    <section class="panel">
      <div class="cards-grid cards-grid--2">
        <article class="subcard">
          <h2 class="subcard__title">${escapeHtml(c.publishedHeading)}</h2>
          <ul class="boundary-list">
            ${c.publishedItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </article>

        <article class="subcard subcard--white">
          <h2 class="subcard__title">${escapeHtml(c.omittedHeading)}</h2>
          <ul class="boundary-list">
            ${c.omittedItems.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
          </ul>
        </article>
      </div>

      <div class="page-pager">
        <a class="pixel-btn" href="${escapeHtml(buildLocalizedHref('./interests.html', dict.code))}">
          ${escapeHtml(c.prevLinkLabel)}
        </a>
        <a class="pixel-btn pixel-btn--primary" href="${escapeHtml(buildLocalizedHref('./index.html', dict.code))}">
          ${escapeHtml(c.nextLinkLabel)}
        </a>
      </div>
    </section>
  `;
}

function readFormInputs(form: HTMLFormElement): ContactInput {
  const data = new FormData(form);
  return {
    name: String(data.get('name') ?? ''),
    email: String(data.get('email') ?? ''),
    message: String(data.get('message') ?? '')
  };
}

function applyFieldErrors(
  form: HTMLFormElement,
  fieldErrors: Partial<Record<keyof ContactInput, string>>,
  focusFirst = false
): void {
  const fields: (keyof ContactInput)[] = ['name', 'email', 'message'];
  let firstInvalidEl: HTMLInputElement | HTMLTextAreaElement | null = null;

  for (const field of fields) {
    const control = form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement | null;
    const errorEl = form.querySelector<HTMLElement>(`[data-field-error="${field}"]`);
    const msg = fieldErrors[field];

    if (control) {
      if (msg) {
        control.setAttribute('aria-invalid', 'true');
        if (!firstInvalidEl) firstInvalidEl = control;
      } else {
        control.removeAttribute('aria-invalid');
      }
    }
    if (errorEl) {
      errorEl.textContent = msg ?? '';
    }
  }

  if (focusFirst && firstInvalidEl) {
    firstInvalidEl.focus();
  }
}

function showErrors(
  form: HTMLFormElement,
  box: HTMLElement,
  errors: string[],
  fieldErrors: Partial<Record<keyof ContactInput, string>>
): void {
  applyFieldErrors(form, fieldErrors, true);
  box.className = 'form-feedback is-error';
  box.setAttribute('role', 'alert');
  box.innerHTML = errors.map((err) => `<p>${escapeHtml(err)}</p>`).join('');
}

function showSuccess(
  form: HTMLFormElement,
  box: HTMLElement,
  statusText: string,
  mailtoUri?: string
): void {
  applyFieldErrors(form, {}, false);
  box.className = 'form-feedback is-ready';
  box.setAttribute('role', 'status');
  const mailLink = mailtoUri
    ? `<p><a class="pixel-btn pixel-btn--small" href="${escapeHtml(mailtoUri)}">${escapeHtml(statusText)}</a></p>`
    : `<p>${escapeHtml(statusText)}</p>`;
  box.innerHTML = mailLink;
}

export function bindContactEvents(
  root: HTMLElement,
  dict: LocaleDictionary,
  draft: ContactInput
): void {
  const form = root.querySelector<HTMLFormElement>('[data-contact-form]');
  const feedback = root.querySelector<HTMLElement>('[data-form-feedback]');
  const copyBtn = root.querySelector<HTMLButtonElement>('[data-copy-draft]');

  if (!form || !feedback) return;

  const fields: (keyof ContactInput)[] = ['name', 'email', 'message'];
  for (const field of fields) {
    const control = form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement | null;
    control?.addEventListener('input', () => {
      draft[field] = control.value;
      control.removeAttribute('aria-invalid');
      const errorEl = form.querySelector<HTMLElement>(`[data-field-error="${field}"]`);
      if (errorEl) errorEl.textContent = '';
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const current = readFormInputs(form);
    draft.name = current.name;
    draft.email = current.email;
    draft.message = current.message;

    const result = validateContactForm(current, dict);
    if (!result.valid) {
      showErrors(form, feedback, result.errors, result.fieldErrors);
      return;
    }
    const mailtoUri = buildMailtoUri(result.normalized, dict);
    showSuccess(form, feedback, dict.contact.validation.readyStatus, mailtoUri);
    window.location.href = mailtoUri;
  });

  copyBtn?.addEventListener('click', async () => {
    const current = readFormInputs(form);
    draft.name = current.name;
    draft.email = current.email;
    draft.message = current.message;

    const result = validateContactForm(current, dict);
    if (!result.valid) {
      showErrors(form, feedback, result.errors, result.fieldErrors);
      return;
    }
    const draftText = buildPlainTextDraft(result.normalized, dict);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(draftText);
        showSuccess(form, feedback, dict.contact.copiedLabel);
      } else {
        showSuccess(form, feedback, `${dict.contact.copyFailedLabel}\n\n${draftText}`);
      }
    } catch {
      showSuccess(form, feedback, `${dict.contact.copyFailedLabel}\n\n${draftText}`);
    }
  });
}
