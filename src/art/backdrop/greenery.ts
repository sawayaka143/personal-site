import { rect, renderSteppedHill } from './svgHelpers';

const STEP = 4;
const VIEW_WIDTH = 320;
const VIEW_HEIGHT = 180;
const COLUMNS = VIEW_WIDTH / STEP;

type FlowerKind = 'lavender' | 'daisy' | 'bell' | 'buttercup';
type FlowerTone = 'lilac' | 'blush' | 'cream' | 'butter';

interface FlowerSpec {
  x: number;
  y: number;
  kind: FlowerKind;
  tone: FlowerTone;
  lean?: -1 | 1;
  tall?: boolean;
}

interface GrassTuftSpec {
  x: number;
  y: number;
  variant: 'short' | 'wide' | 'sprig';
  tone?: 'dark' | 'mid' | 'light';
}

const PALETTE = {
  farHill: '#D4E4D3',
  farCrest: '#E3EFE1',
  midHill: '#BDD4B8',
  midCrest: '#CDE0C8',
  midShadow: '#B2CCA9',
  nearHill: '#A2C29D',
  nearCrest: '#B4D1AF',
  nearShade: '#93B68E',
  nearDeep: '#84A87F',
  stem: '#5C805A',
  stemLight: '#6F956C',
  leaf: '#6F956C',
  leafShade: '#537551',
  lilac: '#CCBBE8',
  lilacDeep: '#B39DDB',
  lilacLight: '#EAE2F8',
  blush: '#F0D4DE',
  blushDeep: '#E2AFC2',
  blushLight: '#FAF0F4',
  cream: '#F9F6EE',
  creamShade: '#E6E2F3',
  butter: '#FAF1C7',
  butterDeep: '#EDD88E'
} as const;

function buildHillHeights(fn: (t: number) => number): number[] {
  const heights: number[] = [];
  for (let i = 0; i < COLUMNS; i += 1) {
    const t = i / (COLUMNS - 1);
    heights.push(Math.round(fn(t)));
  }
  return heights;
}

function renderHills(): string {
  const farHeights = buildHillHeights(
    (t) => 104 - 16 * Math.pow(t, 1.45) + 4 * Math.sin(t * Math.PI * 2.1)
  );
  const midHeights = buildHillHeights(
    (t) => 124 - 18 * Math.pow(t, 1.35) + 4 * Math.sin(t * Math.PI * 2.4 + 0.5)
  );
  const nearHeights = buildHillHeights(
    (t) => 141 - 19 * Math.pow(t, 1.55) + 3.5 * Math.cos(t * Math.PI * 2.3)
  );

  // Subtle contour shading bands across the foreground meadow for gentle depth.
  const contourBands = [
    rect(0, 158, 120, 22, PALETTE.nearShade),
    rect(48, 154, 52, 4, PALETTE.nearShade),
    rect(120, 162, 92, 18, PALETTE.nearShade),
    rect(212, 152, 108, 28, PALETTE.nearShade),
    rect(256, 146, 64, 6, PALETTE.nearShade),
    rect(0, 169, 320, 11, PALETTE.nearDeep),
    rect(16, 166, 40, 3, PALETTE.nearDeep),
    rect(236, 164, 84, 5, PALETTE.nearDeep),
    // Soft mid-hill shadow strip on right slope.
    rect(204, 122, 44, 3, PALETTE.midShadow),
    rect(252, 116, 40, 3, PALETTE.midShadow),
    rect(34, 130, 32, 2, PALETTE.midShadow)
  ].join('');

  return [
    renderSteppedHill(farHeights, STEP, VIEW_HEIGHT, PALETTE.farHill, PALETTE.farCrest),
    renderSteppedHill(midHeights, STEP, VIEW_HEIGHT, PALETTE.midHill, PALETTE.midCrest),
    renderSteppedHill(nearHeights, STEP, VIEW_HEIGHT, PALETTE.nearHill, PALETTE.nearCrest),
    contourBands
  ].join('');
}

function renderGrassTuft({ x, y, variant, tone = 'dark' }: GrassTuftSpec): string {
  const blade =
    tone === 'light'
      ? PALETTE.nearCrest
      : tone === 'mid'
        ? PALETTE.stemLight
        : PALETTE.stem;

  if (variant === 'short') {
    return [
      rect(x, y, 1, 3, blade),
      rect(x + 2, y + 1, 1, 2, blade),
      rect(x - 1, y + 1, 1, 2, PALETTE.leaf)
    ].join('');
  }

  if (variant === 'wide') {
    return [
      rect(x - 2, y + 1, 1, 2, PALETTE.leaf),
      rect(x, y - 1, 1, 4, blade),
      rect(x + 2, y, 1, 3, blade),
      rect(x + 4, y + 1, 1, 2, PALETTE.leaf)
    ].join('');
  }

  return [
    rect(x - 1, y, 1, 3, blade),
    rect(x + 1, y - 2, 1, 5, blade),
    rect(x + 3, y + 1, 1, 2, PALETTE.leaf)
  ].join('');
}

function getToneColors(tone: FlowerTone): { main: string; shade: string; light: string } {
  switch (tone) {
    case 'lilac':
      return { main: PALETTE.lilac, shade: PALETTE.lilacDeep, light: PALETTE.lilacLight };
    case 'blush':
      return { main: PALETTE.blush, shade: PALETTE.blushDeep, light: PALETTE.blushLight };
    case 'cream':
      return { main: PALETTE.cream, shade: PALETTE.creamShade, light: PALETTE.cream };
    case 'butter':
      return { main: PALETTE.butter, shade: PALETTE.butterDeep, light: PALETTE.cream };
  }
}

function renderFlower(spec: FlowerSpec): string {
  const { x, y, kind, tone, lean = 1, tall = false } = spec;
  const colors = getToneColors(tone);

  if (kind === 'lavender') {
    const stemHeight = tall ? 11 : 9;
    return [
      rect(x, y - stemHeight + 4, 1, stemHeight - 4, PALETTE.stem),
      rect(x - lean, y - 2, 1, 2, PALETTE.leaf),
      rect(x + lean, y - 3, 1, 2, PALETTE.leafShade),
      // Staggered lavender florets ascending the top of the stalk.
      rect(x - 1, y - stemHeight + 3, 3, 2, PALETTE.lilacDeep),
      rect(x - 1, y - stemHeight + 1, 2, 2, PALETTE.lilac),
      rect(x + 1, y - stemHeight + 2, 1, 2, PALETTE.lilac),
      rect(x, y - stemHeight - 1, 2, 2, PALETTE.lilacLight),
      rect(x, y - stemHeight + 3, 1, 1, PALETTE.lilacLight)
    ].join('');
  }

  if (kind === 'daisy') {
    const stemH = tall ? 8 : 6;
    const headX = x + lean;
    const headY = y - stemH;
    return [
      rect(x, y - 3, 1, 3, PALETTE.stem),
      rect(headX, headY + 1, 1, stemH - 3, PALETTE.stemLight),
      rect(x - lean, y - 2, 1, 1, PALETTE.leaf),
      rect(x + lean, y - 3, 2, 1, PALETTE.leaf),
      // 5x5 star/cross pixel petals around a warm center.
      rect(headX - 1, headY - 2, 3, 1, colors.main),
      rect(headX - 1, headY + 2, 3, 1, colors.shade),
      rect(headX - 2, headY - 1, 1, 3, colors.main),
      rect(headX + 2, headY - 1, 1, 3, colors.shade),
      rect(headX - 1, headY - 1, 3, 3, colors.light),
      rect(headX, headY, 1, 1, tone === 'butter' ? PALETTE.blushDeep : PALETTE.butter)
    ].join('');
  }

  if (kind === 'bell') {
    const stemH = tall ? 8 : 7;
    const headX = x + lean * 2;
    const headY = y - stemH;
    return [
      rect(x, y - 4, 1, 4, PALETTE.stem),
      rect(x + lean, y - stemH + 1, 1, stemH - 4, PALETTE.stemLight),
      rect(x - lean, y - 2, 2, 1, PALETTE.leaf),
      // Cupped bellflower hanging gracefully off the curved stem.
      rect(headX - 1, headY, 3, 2, colors.main),
      rect(headX - 1, headY + 2, 1, 1, colors.shade),
      rect(headX + 1, headY + 2, 1, 1, colors.shade),
      rect(headX, headY + 2, 1, 1, PALETTE.butter),
      rect(headX, headY - 1, 1, 1, colors.light)
    ].join('');
  }

  // Low buttercup / clover double-blossom cluster.
  return [
    rect(x - 1, y - 1, 4, 1, PALETTE.leafShade),
    rect(x - 2, y - 2, 2, 1, PALETTE.leaf),
    rect(x + 1, y - 2, 2, 1, PALETTE.leaf),
    rect(x - 1, y - 4, 1, 3, PALETTE.stem),
    rect(x + 2, y - 3, 1, 2, PALETTE.stemLight),
    rect(x - 2, y - 5, 3, 2, colors.main),
    rect(x - 1, y - 5, 1, 1, colors.light),
    rect(x + 1, y - 4, 2, 2, colors.shade),
    rect(x + 2, y - 4, 1, 1, PALETTE.cream)
  ].join('');
}

function renderDistantBlossoms(): string {
  // Subtle distant 2x1 / 2x2 blossom specks on mid-hill for meadow depth.
  const specks: ReadonlyArray<readonly [number, number, string]> = [
    [18, 130, PALETTE.cream],
    [29, 133, PALETTE.lilac],
    [42, 128, PALETTE.blush],
    [76, 134, PALETTE.cream],
    [104, 131, PALETTE.lilac],
    [138, 127, PALETTE.blush],
    [172, 124, PALETTE.butter],
    [206, 120, PALETTE.lilac],
    [242, 117, PALETTE.cream],
    [266, 114, PALETTE.blush],
    [282, 112, PALETTE.lilac],
    [298, 110, PALETTE.cream],
    [310, 115, PALETTE.butter]
  ];
  return specks
    .map(([x, y, fill], index) => rect(x, y, index % 2 === 0 ? 2 : 1, 1, fill))
    .join('');
}

const GRASS_TUFTS: readonly GrassTuftSpec[] = [
  // Left visible margin (x = 14..48)
  { x: 18, y: 147, variant: 'wide', tone: 'dark' },
  { x: 25, y: 162, variant: 'short', tone: 'mid' },
  { x: 34, y: 152, variant: 'sprig', tone: 'dark' },
  { x: 41, y: 170, variant: 'wide', tone: 'dark' },
  { x: 46, y: 144, variant: 'short', tone: 'light' },
  // Center meadow
  { x: 64, y: 164, variant: 'short', tone: 'mid' },
  { x: 86, y: 150, variant: 'wide', tone: 'dark' },
  { x: 112, y: 168, variant: 'sprig', tone: 'dark' },
  { x: 134, y: 156, variant: 'short', tone: 'light' },
  { x: 158, y: 171, variant: 'wide', tone: 'dark' },
  { x: 188, y: 154, variant: 'sprig', tone: 'mid' },
  { x: 214, y: 165, variant: 'short', tone: 'dark' },
  { x: 238, y: 145, variant: 'wide', tone: 'light' },
  { x: 258, y: 160, variant: 'short', tone: 'mid' },
  // Right visible margin (x = 272..308)
  { x: 274, y: 138, variant: 'sprig', tone: 'dark' },
  { x: 284, y: 152, variant: 'wide', tone: 'dark' },
  { x: 294, y: 167, variant: 'short', tone: 'mid' },
  { x: 302, y: 132, variant: 'wide', tone: 'light' },
  { x: 309, y: 158, variant: 'sprig', tone: 'dark' }
];

const FLOWERS: readonly FlowerSpec[] = [
  // Left visible margin cluster (x = 16..46)
  { x: 16, y: 156, kind: 'lavender', tone: 'lilac', lean: 1, tall: true },
  { x: 21, y: 168, kind: 'daisy', tone: 'cream', lean: -1 },
  { x: 28, y: 149, kind: 'bell', tone: 'blush', lean: 1 },
  { x: 32, y: 173, kind: 'lavender', tone: 'lilac', lean: -1 },
  { x: 38, y: 160, kind: 'daisy', tone: 'blush', lean: 1, tall: true },
  { x: 43, y: 151, kind: 'buttercup', tone: 'butter' },
  // Mid-left to center-right clusters (natural patches across full preview)
  { x: 58, y: 158, kind: 'lavender', tone: 'lilac', lean: 1 },
  { x: 69, y: 171, kind: 'buttercup', tone: 'cream' },
  { x: 82, y: 155, kind: 'daisy', tone: 'lilac', lean: -1 },
  { x: 97, y: 165, kind: 'bell', tone: 'blush', lean: 1, tall: true },
  { x: 118, y: 152, kind: 'daisy', tone: 'cream', lean: 1 },
  { x: 129, y: 173, kind: 'lavender', tone: 'lilac', lean: -1, tall: true },
  { x: 146, y: 162, kind: 'buttercup', tone: 'butter' },
  { x: 168, y: 148, kind: 'bell', tone: 'lilac', lean: -1 },
  { x: 179, y: 166, kind: 'daisy', tone: 'blush', lean: 1 },
  { x: 199, y: 156, kind: 'lavender', tone: 'lilac', lean: 1, tall: true },
  { x: 210, y: 144, kind: 'daisy', tone: 'cream', lean: -1 },
  { x: 226, y: 169, kind: 'bell', tone: 'blush', lean: 1 },
  { x: 244, y: 152, kind: 'buttercup', tone: 'cream' },
  { x: 260, y: 142, kind: 'lavender', tone: 'lilac', lean: -1 },
  // Right visible margin cluster rising up the slope (x = 272..306)
  { x: 272, y: 162, kind: 'daisy', tone: 'blush', lean: -1, tall: true },
  { x: 278, y: 146, kind: 'lavender', tone: 'lilac', lean: 1, tall: true },
  { x: 285, y: 133, kind: 'bell', tone: 'cream', lean: -1 },
  { x: 289, y: 171, kind: 'buttercup', tone: 'butter' },
  { x: 295, y: 157, kind: 'daisy', tone: 'lilac', lean: 1 },
  { x: 300, y: 142, kind: 'lavender', tone: 'lilac', lean: -1, tall: true },
  { x: 306, y: 166, kind: 'bell', tone: 'blush', lean: 1 },
  { x: 312, y: 136, kind: 'daisy', tone: 'cream', lean: -1 }
];

export function renderGreenery(): string {
  const tufts = GRASS_TUFTS.map(renderGrassTuft).join('');
  const flowers = FLOWERS.map(renderFlower).join('');
  return `${renderHills()}${renderDistantBlossoms()}${tufts}${flowers}`;
}
