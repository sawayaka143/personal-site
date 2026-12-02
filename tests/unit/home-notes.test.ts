import { describe, expect, it } from 'vitest';
import { getDictionary } from '../../src/i18n/engine';
import {
  advanceHomeNote,
  createInitialHomeState,
  interactWithCat,
  resolveHomeQuote
} from '../../src/pages/home';

describe('Home notes and Easter egg state', () => {
  it('cycles normal notes deterministically on click 1 and respects milestones at 8, 18, 30', () => {
    const en = getDictionary('en');
    const kk = getDictionary('kk');
    const state = createInitialHomeState();

    expect(resolveHomeQuote(en, state)).toBe(en.home.quotes[0]);

    advanceHomeNote(state, en, () => 0.99);
    expect(state.clickCount).toBe(1);
    expect(state.activeNoteKind).toBe('normal');
    expect(resolveHomeQuote(en, state)).toBe(en.home.quotes[1]);

    for (let i = 2; i <= 8; i += 1) {
      advanceHomeNote(state, en, () => 0.99);
    }
    expect(state.clickCount).toBe(8);
    expect(state.activeNoteKind).toBe('milestone');
    expect(resolveHomeQuote(en, state)).toBe(en.home.milestoneNotes['8']);
    expect(resolveHomeQuote(kk, state)).toBe(kk.home.milestoneNotes['8']);

    for (let i = 9; i <= 30; i += 1) {
      advanceHomeNote(state, en, () => 0.99);
    }
    expect(state.clickCount).toBe(30);
    expect(state.twilightSky).toBe(true);
    expect(resolveHomeQuote(en, state)).toBe(en.home.milestoneNotes['30']);
  });

  it('triggers 1/32 ultra-rare and 1/16 rare rolls after click 1', () => {
    const en = getDictionary('en');
    const state = createInitialHomeState();

    advanceHomeNote(state, en, () => 0.0);
    expect(state.activeNoteKind).toBe('normal');

    advanceHomeNote(state, en, () => 0.01);
    expect(state.activeNoteKind).toBe('ultra');
    expect(state.twilightSky).toBe(true);
    expect(resolveHomeQuote(en, state)).toBe(en.home.ultraRareNote);

    advanceHomeNote(state, en, () => 0.05);
    expect(state.activeNoteKind).toBe('rare');
    expect(en.home.rareNotes).toContain(resolveHomeQuote(en, state));
  });

  it('cycles cat reactions and toggles twilight on rare cat click roll', () => {
    const state = createInitialHomeState();
    interactWithCat(state, () => 0.5);
    expect(state.catReaction).toBe('Zzz');
    expect(state.twilightSky).toBe(false);

    interactWithCat(state, () => 0.01);
    expect(state.catReaction).toBe('♪');
    expect(state.twilightSky).toBe(true);
  });
});
