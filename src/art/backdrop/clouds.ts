import { rect } from './svgHelpers';

export type CloudVariant = 'bigCumulus' | 'mediumPuff' | 'wispyStreak' | 'smallPuff';

interface CloudPlacement {
  x: number;
  y: number;
  variant: CloudVariant;
  flip?: boolean;
}

const CLOUD_TONES: Record<string, string> = {
  H: '#FFFFFF',
  B: '#F9F6EE',
  M: '#ECE7F6',
  S: '#D6CEE9'
};

const CLOUD_SPRITES: Record<CloudVariant, readonly string[]> = {
  bigCumulus: [
    '................HHHHHH........................',
    '.............HHHHHHHHHHHH.....................',
    '...........HHHHBBBBBBBBHHHH...................',
    '.....HHHHH.HHBBBBBBBBBBBBBBHHH....HHHH........',
    '...HHHBBBHHHHBBBBBBBBBBBBBBBBHH..HHBBHHH......',
    '..HHBBBBBBBBBBBBBBBBBBBBBBBBBBHHHHBBBBBBH.....',
    '.HHBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBHH...',
    'HHBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBH..',
    'HBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBH.',
    'HBBBBBBBBBBBMBBBBBBBBBBBMMBBBBBBBBBBBBBBMMBBBH',
    'MMBBBBBBMMMMMMBBBBBBBMMMMMMMMBBBBBBBBBMMMMMMBM',
    '.MMMMMMMMMMMMMMMBMMMMMMMMMMMMMMMMMMMMMMMMMMMM.',
    '..SSSSSSSSSSSSSSSMMMMMMMMMMMSSSSSSSSSSSSSSSS..',
    '....SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS....'
  ],
  mediumPuff: [
    '.........HHHHHH...............',
    '.......HHHBBBBHHH.............',
    '.....HHHBBBBBBBBHHH...HHHH....',
    '...HHHBBBBBBBBBBBBHHHHBBBBHH..',
    '..HBBBBBBBBBBBBBBBBBBBBBBBBBH.',
    '.HBBBBBBBBBBBBBBBBBBBBBBBBBBBH',
    '.HBBBBBBBBMMBBBBBBBBBBBMMBBBBH',
    '.MMBBBBMMMMMMBBBBBBBBBMMMMMBMM',
    '..MMMMMMMMMMMMMMBMMMMMMMMMMMM.',
    '...SSSSSSSSSSSSSSSSSSSSSSSSS..'
  ],
  wispyStreak: [
    '............HHHHHH................',
    '........HHHHBBBBBBHHHH............',
    '...HHHHHBBBBBBBBBBBBBBHHHHH.......',
    '.MMBBBBBBBBBBBBBBBBBBBBBBBBMMMM...',
    '..SSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS.',
    '.....SSSSSSSSSSSSSSSSSSSSSSSSS....'
  ],
  smallPuff: [
    '.....HHHHHH.......',
    '...HHHBBBBHHH.....',
    '.HHHBBBBBBBBHHH...',
    'HBBBBBBBBBBBBBBH..',
    'HBBBBBBMMBBBBBBBH.',
    '.MMMMMMBMMMMMMMM..',
    '..SSSSSSSSSSSSS...'
  ]
};

/**
 * Renders a character-grid pixel cloud using horizontal run-length merging
 * for crisp edges and compact SVG output.
 */
export function renderCloudComponent({ x, y, variant, flip = false }: CloudPlacement): string {
  const rows = CLOUD_SPRITES[variant];
  const parts: string[] = [];

  for (let rowIdx = 0; rowIdx < rows.length; rowIdx += 1) {
    const rawRow = rows[rowIdx]!;
    const row = flip ? rawRow.split('').reverse().join('') : rawRow;
    let col = 0;

    while (col < row.length) {
      const ch = row[col]!;
      if (ch === '.') {
        col += 1;
        continue;
      }

      let span = 1;
      while (col + span < row.length && row[col + span] === ch) {
        span += 1;
      }

      const fill = CLOUD_TONES[ch];
      if (fill) {
        parts.push(rect(x + col, y + rowIdx, span, 1, fill));
      }

      col += span;
    }
  }

  return parts.join('');
}

const CLOUD_PLACEMENTS: readonly CloudPlacement[] = [
  // Left visible margin beside header/hero (x = 14..58)
  { x: 24, y: 27, variant: 'wispyStreak' },
  { x: 14, y: 49, variant: 'mediumPuff' },
  // Center sky across full-bleed view
  { x: 82, y: 40, variant: 'bigCumulus' },
  { x: 148, y: 60, variant: 'smallPuff', flip: true },
  { x: 174, y: 31, variant: 'wispyStreak', flip: true },
  { x: 214, y: 53, variant: 'mediumPuff', flip: true },
  // Right visible margin framing the Hero panel & cat card (x = 256..312)
  { x: 254, y: 24, variant: 'wispyStreak' },
  { x: 266, y: 39, variant: 'bigCumulus', flip: true },
  { x: 280, y: 66, variant: 'smallPuff' }
];

export function renderClouds(): string {
  return CLOUD_PLACEMENTS.map(renderCloudComponent).join('');
}
