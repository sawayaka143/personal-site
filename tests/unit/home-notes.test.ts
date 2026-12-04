import { describe, expect, it, vi } from 'vitest';
import { getDictionary } from '../../src/i18n/engine';
import { renderHomePage } from '../../src/pages/home';
import {
  advanceHomeNote,
  createInitialHomeState,
  interactWithCat,
  resolveHomeNote
} from '../../src/pages/homeState';
import { startTypewriter } from '../../src/utils/typewriter';

describe('Home notes and Easter egg state', () => {
  it('UT-09: cycles normal notes deterministically on click 1 and respects milestones at 8, 18, 30', () => {
    const en = getDictionary('en');
    const kk = getDictionary('kk');
    const state = createInitialHomeState();

    expect(resolveHomeNote(en, state)).toBe(en.home.homeNotes[0]);

    advanceHomeNote(state, en, () => 0.99);
    expect(state.clickCount).toBe(1);
    expect(state.activeNote.kind).toBe('normal');
    expect(resolveHomeNote(en, state)).toBe(en.home.homeNotes[1]);

    for (let i = 2; i <= 8; i += 1) {
      advanceHomeNote(state, en, () => 0.99);
    }
    expect(state.clickCount).toBe(8);
    expect(state.activeNote.kind).toBe('milestone');
    expect(resolveHomeNote(en, state)).toBe(en.home.milestoneNotes['8']);
    expect(resolveHomeNote(kk, state)).toBe(kk.home.milestoneNotes['8']);

    for (let i = 9; i <= 30; i += 1) {
      advanceHomeNote(state, en, () => 0.99);
    }
    expect(state.clickCount).toBe(30);
    expect(state.twilightSky).toBe(true);
    expect(resolveHomeNote(en, state)).toBe(en.home.milestoneNotes['30']);
  });

  it('UT-10: triggers 1/32 ultra-rare and 1/16 rare rolls after click 1', () => {
    const en = getDictionary('en');
    const state = createInitialHomeState();

    advanceHomeNote(state, en, () => 0.0);
    expect(state.activeNote.kind).toBe('normal');

    advanceHomeNote(state, en, () => 0.01);
    expect(state.activeNote.kind).toBe('ultra');
    expect(state.twilightSky).toBe(true);
    expect(resolveHomeNote(en, state)).toBe(en.home.ultraRareNote);

    advanceHomeNote(state, en, () => 0.05);
    expect(state.activeNote.kind).toBe('rare');
    expect(en.home.rareNotes).toContain(resolveHomeNote(en, state));
  });

  it('UT-11: cycles cat reactions, clears initial Click me prompt, and toggles twilight on rare roll', () => {
    const en = getDictionary('en');
    const state = createInitialHomeState();
    expect(state.catTouched).toBe(false);
    expect(renderHomePage(en, state)).toContain(en.home.catPrompt);

    interactWithCat(state, () => 0.5);
    expect(state.catTouched).toBe(true);
    expect(state.catReaction).toBe('zzz');
    expect(state.twilightSky).toBe(false);
    expect(renderHomePage(en, state)).not.toContain(en.home.catPrompt);

    interactWithCat(state, () => 0.01);
    expect(state.catReaction).toBe('note');
    expect(state.twilightSky).toBe(true);
  });

  it('UT-12: reveals text immediately when window is unavailable or skips cleanly when finish() is called', () => {
    const typedEl = { textContent: '', isConnected: true } as unknown as HTMLElement;
    const onComplete = vi.fn();
    const handle = startTypewriter({
      typedEl,
      fullText: 'Hello meadow',
      onComplete
    });
    handle.finish();
    expect(handle.isDone()).toBe(true);
    expect(typedEl.textContent).toBe('Hello meadow');
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
