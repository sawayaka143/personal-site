import type { CatReactionKey, LocaleDictionary } from '../types';

export type ActiveNote =
  | { kind: 'normal' }
  | { kind: 'milestone'; key: string }
  | { kind: 'rare'; index: number }
  | { kind: 'ultra' };

export interface HomeState {
  noteIndex: number;
  clickCount: number;
  activeNote: ActiveNote;
  twilightSky: boolean;
  catReaction: CatReactionKey | null;
  catTouched: boolean;
  revealedNoteText: string | null;
}

const CAT_REACTION_CYCLE: readonly CatReactionKey[] = ['zzz', 'note', 'heart'];

export function createInitialHomeState(): HomeState {
  return {
    noteIndex: 0,
    clickCount: 0,
    activeNote: { kind: 'normal' },
    twilightSky: false,
    catReaction: null,
    catTouched: false,
    revealedNoteText: null
  };
}

export function resolveHomeNote(dict: LocaleDictionary, state: HomeState): string {
  const h = dict.home;
  switch (state.activeNote.kind) {
    case 'ultra':
      return h.ultraRareNote;
    case 'milestone':
      return (
        h.milestoneNotes[state.activeNote.key] ??
        h.homeNotes[state.noteIndex % h.homeNotes.length] ??
        ''
      );
    case 'rare':
      return h.rareNotes.length > 0
        ? (h.rareNotes[state.activeNote.index % h.rareNotes.length] ?? h.homeNotes[0] ?? '')
        : (h.homeNotes[0] ?? '');
    case 'normal':
      return h.homeNotes[state.noteIndex % h.homeNotes.length] ?? h.homeNotes[0] ?? '';
  }
}

export function advanceHomeNote(
  state: HomeState,
  dict: LocaleDictionary,
  rng: () => number = Math.random
): void {
  const h = dict.home;
  state.clickCount += 1;

  const milestoneKey = String(state.clickCount);
  if (Object.prototype.hasOwnProperty.call(h.milestoneNotes, milestoneKey)) {
    state.activeNote = { kind: 'milestone', key: milestoneKey };
    state.catReaction = state.clickCount >= 30 ? 'star' : 'question';
    if (state.clickCount >= 30) {
      state.twilightSky = true;
    }
    return;
  }

  if (state.clickCount >= 2) {
    const roll = rng();
    if (roll < 1 / 32) {
      state.activeNote = { kind: 'ultra' };
      state.twilightSky = true;
      state.catReaction = 'star';
      return;
    }
    if (roll < 1 / 32 + 1 / 16 && h.rareNotes.length > 0) {
      state.activeNote = { kind: 'rare', index: Math.floor(rng() * h.rareNotes.length) };
      state.catReaction = 'note';
      return;
    }
  }

  state.noteIndex = (state.noteIndex + 1) % h.homeNotes.length;
  state.activeNote = { kind: 'normal' };
  state.catReaction = null;
}

export function interactWithCat(
  state: HomeState,
  rng: () => number = Math.random
): void {
  state.catTouched = true;
  const idx = state.catReaction ? CAT_REACTION_CYCLE.indexOf(state.catReaction) : -1;
  if (idx === -1) {
    state.catReaction = CAT_REACTION_CYCLE[0] ?? null;
  } else {
    state.catReaction =
      idx + 1 < CAT_REACTION_CYCLE.length ? (CAT_REACTION_CYCLE[idx + 1] ?? null) : null;
  }

  if (rng() < 1 / 16) {
    state.twilightSky = !state.twilightSky;
  }
}
