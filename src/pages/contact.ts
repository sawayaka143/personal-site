import {
  buildMailtoUri,
  buildPlainTextDraft,
  type ContactInput,
  validateContactForm
} from '../contact/validator';
import type { LocaleDictionary } from '../types';
import { escapeHtml } from '../utils/html';

export function renderContactPage(dict: LocaleDictionary): string {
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
              placeholder="${escapeHtml(c.namePlaceholder)}"
              required
            />
          </label>

          <label for="contact-email">
            <span>${escapeHtml(c.emailInputLabel)}</span>
            <input
              id="contact-email"
              name="email"
              type="email"
              autocomplete="email"
              placeholder="${escapeHtml(c.emailPlaceholder)}"
              required
            />
          </label>

          <label for="contact-message">
            <span>${escapeHtml(c.messageLabel)}</span>
            <textarea
              id="contact-message"
              name="message"
              rows="4"
              placeholder="${escapeHtml(c.messagePlaceholder)}"
              required
            ></textarea>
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

function showErrors(box: HTMLElement, errors: string[]): void {
  box.className = 'form-feedback is-error';
  box.setAttribute('role', 'alert');
  box.innerHTML = errors.map((err) => `<p>${escapeHtml(err)}</p>`).join('');
}

function showSuccess(box: HTMLElement, statusText: string, mailtoUri?: string): void {
  box.className = 'form-feedback is-ready';
  box.setAttribute('role', 'status');
  const mailLink = mailtoUri
    ? `<p><a class="pixel-btn pixel-btn--small" href="${escapeHtml(mailtoUri)}">${escapeHtml(statusText)}</a></p>`
    : `<p>${escapeHtml(statusText)}</p>`;
  box.innerHTML = mailLink;
}

export function bindContactEvents(root: HTMLElement, dict: LocaleDictionary): void {
  const form = root.querySelector<HTMLFormElement>('[data-contact-form]');
  const feedback = root.querySelector<HTMLElement>('[data-form-feedback]');
  const copyBtn = root.querySelector<HTMLButtonElement>('[data-copy-draft]');

  if (!form || !feedback) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = validateContactForm(readFormInputs(form), dict);
    if (!result.valid) {
      showErrors(feedback, result.errors);
      return;
    }
    const mailtoUri = buildMailtoUri(result.normalized, dict);
    showSuccess(feedback, dict.contact.validation.readyStatus, mailtoUri);
  });

  copyBtn?.addEventListener('click', async () => {
    const result = validateContactForm(readFormInputs(form), dict);
    if (!result.valid) {
      showErrors(feedback, result.errors);
      return;
    }
    const draft = buildPlainTextDraft(result.normalized, dict);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(draft);
        showSuccess(feedback, dict.contact.copiedLabel);
      } else {
        showSuccess(feedback, `${dict.contact.copyFailedLabel}\n\n${draft}`);
      }
    } catch {
      showSuccess(feedback, `${dict.contact.copyFailedLabel}\n\n${draft}`);
    }
  });
}
