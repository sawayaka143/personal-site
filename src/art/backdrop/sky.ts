import { rect } from './svgHelpers';

const VIEW_WIDTH = 320;

interface SkyBand {
  y: number;
  height: number;
  fill: string;
}

type StarKind = 'twinkle5' | 'cross3' | 'dot2' | 'dot1';
type StarTone = 'cream' | 'butter' | 'mist';

interface StarSpec {
  x: number;
  y: number;
  kind: StarKind;
  tone: StarTone;
}

/**
 * 10-stop dusk lavender sky descending from deep twilight periwinkle-lavender
 * through soft orchid mist to warm meadow horizon cream.
 */
const SKY_BANDS: readonly SkyBand[] = [
  { y: 0, height: 10, fill: '#8E85BE' },
  { y: 10, height: 10, fill: '#9C93CA' },
  { y: 20, height: 11, fill: '#ABA2D6' },
  { y: 31, height: 12, fill: '#BBB2E1' },
  { y: 43, height: 12, fill: '#CBC3EC' },
  { y: 55, height: 12, fill: '#DAD3F3' },
  { y: 67, height: 12, fill: '#E6E0F5' },
  { y: 79, height: 11, fill: '#EFE8F4' },
  { y: 90, height: 10, fill: '#F5EFEF' },
  { y: 100, height: 12, fill: '#F9F6EE' }
];

function renderSkyDitherDefs(): string {
  const defs: string[] = [];

  for (let i = 0; i < SKY_BANDS.length - 1; i += 1) {
    const upper = SKY_BANDS[i]!;
    const lower = SKY_BANDS[i + 1]!;
    // Staggered 4-row Bayer dither transitions (no 2px vertical striping).
    defs.push(
      `<pattern id="sky-dither-a-${i}" width="4" height="1" patternUnits="userSpaceOnUse">${rect(1, 0, 1, 1, lower.fill)}</pattern>`,
      `<pattern id="sky-dither-b-${i}" width="2" height="1" patternUnits="userSpaceOnUse">${rect(0, 0, 1, 1, lower.fill)}</pattern>`,
      `<pattern id="sky-dither-c-${i}" width="2" height="1" patternUnits="userSpaceOnUse">${rect(0, 0, 1, 1, upper.fill)}</pattern>`,
      `<pattern id="sky-dither-d-${i}" width="4" height="1" patternUnits="userSpaceOnUse">${rect(1, 0, 1, 1, upper.fill)}</pattern>`
    );
  }

  return `<defs>${defs.join('')}</defs>`;
}

function renderSkyGradient(): string {
  const bands = SKY_BANDS.map((band) => rect(0, band.y, VIEW_WIDTH, band.height, band.fill));
  const dithers: string[] = [];

  for (let i = 0; i < SKY_BANDS.length - 1; i += 1) {
    const seamY = SKY_BANDS[i + 1]!.y;
    dithers.push(
      rect(0, seamY - 2, VIEW_WIDTH, 1, `url(#sky-dither-a-${i})`),
      rect(0, seamY - 1, VIEW_WIDTH, 1, `url(#sky-dither-b-${i})`),
      rect(0, seamY, VIEW_WIDTH, 1, `url(#sky-dither-c-${i})`),
      rect(0, seamY + 1, VIEW_WIDTH, 1, `url(#sky-dither-d-${i})`)
    );
  }

  return `${renderSkyDitherDefs()}${bands.join('')}${dithers.join('')}`;
}

function getStarColors(tone: StarTone): { core: string; arm: string; tip: string } {
  switch (tone) {
    case 'butter':
      return { core: '#FFF9DE', arm: '#FAF1C7', tip: '#E6E0F5' };
    case 'cream':
      return { core: '#FFFFFF', arm: '#F9F6EE', tip: '#DAD3F3' };
    case 'mist':
      return { core: '#F9F6EE', arm: '#E6E2F3', tip: '#CBC3EC' };
  }
}

function renderStar({ x, y, kind, tone }: StarSpec): string {
  const colors = getStarColors(tone);

  if (kind === 'twinkle5') {
    return [
      rect(x, y, 1, 1, colors.core),
      rect(x - 1, y, 1, 1, colors.arm),
      rect(x + 1, y, 1, 1, colors.arm),
      rect(x, y - 1, 1, 1, colors.arm),
      rect(x, y + 1, 1, 1, colors.arm),
      rect(x - 2, y, 1, 1, colors.tip),
      rect(x + 2, y, 1, 1, colors.tip),
      rect(x, y - 2, 1, 1, colors.tip),
      rect(x, y + 2, 1, 1, colors.tip)
    ].join('');
  }

  if (kind === 'cross3') {
    return [
      rect(x, y, 1, 1, colors.core),
      rect(x - 1, y, 1, 1, colors.arm),
      rect(x + 1, y, 1, 1, colors.arm),
      rect(x, y - 1, 1, 1, colors.arm),
      rect(x, y + 1, 1, 1, colors.arm)
    ].join('');
  }

  if (kind === 'dot2') {
    return rect(x, y, 1, 1, colors.core) + rect(x + 1, y, 1, 1, colors.tip);
  }

  return rect(x, y, 1, 1, colors.arm);
}

const STARS: readonly StarSpec[] = [
  // Left visible margin (x = 18..46)
  { x: 20, y: 12, kind: 'twinkle5', tone: 'butter' },
  { x: 27, y: 5, kind: 'dot1', tone: 'cream' },
  { x: 35, y: 19, kind: 'cross3', tone: 'cream' },
  { x: 42, y: 8, kind: 'dot2', tone: 'mist' },
  { x: 24, y: 31, kind: 'dot1', tone: 'mist' },
  { x: 39, y: 40, kind: 'cross3', tone: 'butter' },
  // Center-left to center-right upper dusk sky
  { x: 58, y: 9, kind: 'cross3', tone: 'cream' },
  { x: 74, y: 16, kind: 'dot1', tone: 'butter' },
  { x: 88, y: 6, kind: 'twinkle5', tone: 'cream' },
  { x: 106, y: 24, kind: 'dot1', tone: 'mist' },
  { x: 121, y: 11, kind: 'cross3', tone: 'butter' },
  { x: 138, y: 4, kind: 'dot2', tone: 'cream' },
  { x: 152, y: 18, kind: 'twinkle5', tone: 'cream' },
  { x: 168, y: 8, kind: 'dot1', tone: 'mist' },
  { x: 186, y: 26, kind: 'cross3', tone: 'mist' },
  { x: 202, y: 12, kind: 'twinkle5', tone: 'butter' },
  { x: 218, y: 6, kind: 'dot1', tone: 'cream' },
  { x: 234, y: 21, kind: 'cross3', tone: 'cream' },
  { x: 251, y: 10, kind: 'dot2', tone: 'butter' },
  { x: 266, y: 34, kind: 'dot1', tone: 'mist' },
  // Right visible margin (x = 274..304)
  { x: 277, y: 15, kind: 'cross3', tone: 'butter' },
  { x: 285, y: 6, kind: 'dot1', tone: 'cream' },
  { x: 293, y: 22, kind: 'twinkle5', tone: 'cream' },
  { x: 281, y: 37, kind: 'dot1', tone: 'mist' },
  { x: 301, y: 11, kind: 'cross3', tone: 'mist' },
  { x: 296, y: 44, kind: 'dot1', tone: 'butter' },
  // Outer bleed edges for >1280px viewports
  { x: 8, y: 17, kind: 'cross3', tone: 'mist' },
  { x: 12, y: 34, kind: 'dot1', tone: 'cream' },
  { x: 311, y: 19, kind: 'dot2', tone: 'cream' },
  { x: 314, y: 32, kind: 'dot1', tone: 'mist' }
];

export function renderSky(): string {
  return `${renderSkyGradient()}${STARS.map(renderStar).join('')}`;
}
