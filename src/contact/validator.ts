import type { LocaleDictionary } from '../types';

export interface ContactInput {
  name: string;
  email: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: string[];
  fieldErrors: Partial<Record<keyof ContactInput, string>>;
  normalized: ContactInput;
}

const SIMPLE_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Validates contact draft inputs using translated messages for the active locale. */
export function validateContactForm(
  raw: ContactInput,
  dict: LocaleDictionary
): ContactValidationResult {
  const normalized: ContactInput = {
    name: raw.name.trim(),
    email: raw.email.trim(),
    message: raw.message.trim()
  };

  const errors: string[] = [];
  const fieldErrors: Partial<Record<keyof ContactInput, string>> = {};
  if (normalized.name.length < 2) {
    errors.push(dict.contact.validation.nameRequired);
    fieldErrors.name = dict.contact.validation.nameRequired;
  }
  if (!SIMPLE_EMAIL_PATTERN.test(normalized.email)) {
    errors.push(dict.contact.validation.emailInvalid);
    fieldErrors.email = dict.contact.validation.emailInvalid;
  }
  if (normalized.message.length < 10) {
    errors.push(dict.contact.validation.messageShort);
    fieldErrors.message = dict.contact.validation.messageShort;
  }

  return {
    valid: errors.length === 0,
    errors,
    fieldErrors,
    normalized
  };
}

/** Builds a clean mailto URI addressed strictly to the student's public contact email. */
export function buildMailtoUri(input: ContactInput, dict: LocaleDictionary): string {
  const subject = `${dict.contact.validation.mailSubjectPrefix} ${input.name}`;
  const body = `${input.message}\n\n---\nFrom: ${input.name} (${input.email})`;
  return `mailto:${dict.contact.emailValue}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Formats plain-text message draft for one-click clipboard copy fallback. */
export function buildPlainTextDraft(input: ContactInput, dict: LocaleDictionary): string {
  return [
    `To: ${dict.contact.emailValue}`,
    `Subject: ${dict.contact.validation.mailSubjectPrefix} ${input.name}`,
    `From: ${input.name} <${input.email}>`,
    '',
    input.message
  ].join('\n');
}
