export interface TypewriterOptions {
  typedEl: HTMLElement;
  cursorEl?: HTMLElement | null;
  fullText: string;
  charDelayMs?: number;
  punctuationDelayMs?: number;
  onComplete?: () => void;
}

export interface TypewriterHandle {
  finish: () => void;
  cancel: () => void;
  isDone: () => boolean;
}

const PUNCTUATION_PAUSE_CHARS = new Set(['.', ',', '!', '?', ':', ';', '—']);

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Animates text character-by-character into `typedEl` with brief punctuation
 * pauses and supports immediate completion (skip) or cancellation.
 */
export function startTypewriter({
  typedEl,
  cursorEl,
  fullText,
  charDelayMs = 28,
  punctuationDelayMs = 120,
  onComplete
}: TypewriterOptions): TypewriterHandle {
  let done = false;
  let timerId: number | null = null;
  let index = 0;

  const clearTimer = (): void => {
    if (timerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerId);
      timerId = null;
    }
  };

  const complete = (): void => {
    clearTimer();
    if (done) return;
    done = true;
    typedEl.textContent = fullText;
    cursorEl?.classList.add('is-done');
    onComplete?.();
  };

  const cancel = (): void => {
    clearTimer();
    done = true;
  };

  if (prefersReducedMotion() || fullText.length === 0 || typeof window === 'undefined') {
    complete();
    return {
      finish: complete,
      cancel,
      isDone: () => true
    };
  }

  const step = (): void => {
    if (done) return;
    if (!typedEl.isConnected) {
      cancel();
      return;
    }

    index += 1;
    typedEl.textContent = fullText.slice(0, index);

    if (index >= fullText.length) {
      complete();
      return;
    }

    const lastChar = fullText[index - 1] ?? '';
    const delay = PUNCTUATION_PAUSE_CHARS.has(lastChar) ? punctuationDelayMs : charDelayMs;
    timerId = window.setTimeout(step, delay);
  };

  step();

  return {
    finish: complete,
    cancel,
    isDone: () => done
  };
}
