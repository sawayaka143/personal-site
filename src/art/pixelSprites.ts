import type { ShelfItemId } from '../types';
import { renderLavenderBackdropSvg } from './backdrop';

function renderPixelGrid(
  rows: readonly string[],
  palette: Readonly<Record<string, string>>,
  options: { className: string; width: number; height: number }
): string {
  const gridHeight = rows.length;
  const gridWidth = rows[0]?.length ?? 0;
  const rects: string[] = [];

  for (let y = 0; y < gridHeight; y += 1) {
    const row = rows[y] ?? '';
    let x = 0;
    while (x < row.length) {
      const ch = row[x]!;
      const fill = palette[ch];
      if (!fill) {
        x += 1;
        continue;
      }
      let span = 1;
      while (x + span < row.length && row[x + span] === ch) {
        span += 1;
      }
      rects.push(`<rect x="${x}" y="${y}" width="${span}" height="1" fill="${fill}"/>`);
      x += span;
    }
  }

  return `<svg class="${options.className}" viewBox="0 0 ${gridWidth} ${gridHeight}" width="${options.width}" height="${options.height}" shape-rendering="crispEdges" aria-hidden="true">${rects.join('')}</svg>`;
}

const CAT_PALETTE: Readonly<Record<string, string>> = {
  O: '#2F273B',
  W: '#F9F6EE',
  S: '#E6E2F3',
  P: '#F0D4DE',
  N: '#F0A5B8',
  K: '#5C516D',
  G: '#8EB962',
  L: '#CBE2B5',
  V: '#CCBBE8',
  Y: '#FAF1C7'
};

export function pixelMeadowCatSvg(className = 'pixel-sprite pixel-sprite--cat'): string {
  const rows = [
    '................................',
    '................................',
    '.....OO............OO...........',
    '....OWPO..........OPWO..........',
    '....OWPPO........OPPWO..........',
    '....OWWPOOOOOOOOOOPWWO..........',
    '...OWWWWWWWWWWWWWWWWWWO.........',
    '...OWWWWWWWWWWWWWWWWWWO.........',
    '...OWWWWWOOWWWWWWOOWWWO.........',
    '.KKOWWWWWOOWWWWWWOOWWWOKK.......',
    '...OWWNNWWWWNNWWWWNNWWO....OO...',
    '.KKOWWWWWWWWWWWWWWWWWWOKK.OVVO..',
    '...OWWWWWWWWWWWWWWWWWWWOOOOSSO..',
    '...OWWWWWWWWWWWWWWWWWWWWWWWSWO..',
    '....OWWWWWWWWWWWWWWWWWWWWWSWSO..',
    '....OWWSSWWWWWWSSWWWWWWWWSSSO...',
    '....OWWWOOWWWWOWWWOOWSSSSOOO....',
    '...GLGGGGGGGGGGGGGGGGGGGGGGLG...',
    '..GGGGGGGGGGGGGGGGGGGGGGGGGGGG..',
    '.VYGGGGGGGGGGGGGGGGGGGGGGGGGGYV.',
    '..LLGGGGGGGGGGGGGGGGGGGGGGGGLL..',
    '....LLLLLLLLLLLLLLLLLLLLLLLL....',
    '................................',
    '................................'
  ];

  return renderPixelGrid(rows, CAT_PALETTE, {
    className,
    width: 128,
    height: 96
  });
}

export function pixelCozyCatSvg(className = 'pixel-sprite pixel-sprite--icon'): string {
  const rows = [
    '............................',
    '............................',
    '......OO......OO......Y.....',
    '.....OWPO....OPWO....YVY....',
    '.....OWPPO..OPPWO.....Y.....',
    '.....OWWWOOOOOWWWO..........',
    '....OWWWWWWWWWWWWWO.........',
    '....OWWOOWWWWWWOOWO.........',
    '...KOWWOOWWWWWWOOWOK........',
    '....OWNWWWWNWWWWWNWO........',
    '...KOWWWWWWWWWWWWWOK........',
    '.....OOWWWWWWWWWOO..........',
    '.....OWWWWWWWWWWO...........',
    '....OWWWWWWWWWWWWO.....OO...',
    '....OWWWWWWWWWWWWWO...OVVO..',
    '....OWWWWWSWWWSWWWO...OWSO..',
    '....OWWWWWSWWWSWWWOOOOWWSO..',
    '....OWWWWWWWWWWWWWWWWWWWO...',
    '....OWWWOWWWWWOWWWWSSSSO....',
    '....OWWWOWWWWWOWWWSSSOO.....',
    '....OOOOOOOOOOOOOOOOO.......',
    '...VLGGGGGGGGGGGGGGGLV......',
    '...YLLGGGGGGGGGGGGGGLLY.....',
    '.....LLLLLLLLLLLLLLLL.......',
    '............................',
    '............................',
    '............................',
    '............................'
  ];

  return renderPixelGrid(rows, CAT_PALETTE, {
    className,
    width: 56,
    height: 56
  });
}

export function pixelOakTreeSvg(className = 'pixel-sprite pixel-sprite--oak'): string {
  return `<svg class="${className}" viewBox="0 0 64 56" width="144" height="126" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="18" y="4" width="28" height="18" fill="#4E7A44"/>
    <rect x="12" y="8" width="40" height="16" fill="#3B5F35"/>
    <rect x="8" y="14" width="48" height="12" fill="#4E7A44"/>
    <rect x="14" y="6" width="14" height="6" fill="#8EB962"/>
    <rect x="30" y="8" width="16" height="6" fill="#8EB962"/>
    <rect x="16" y="14" width="18" height="6" fill="#CBE2B5" opacity="0.45"/>
    <rect x="36" y="16" width="14" height="5" fill="#8EB962"/>
    <rect x="20" y="22" width="24" height="5" fill="#2E4A29"/>
    <rect x="28" y="25" width="8" height="21" fill="#4D3A29"/>
    <rect x="26" y="38" width="12" height="8" fill="#4D3A29"/>
    <rect x="24" y="43" width="16" height="4" fill="#2E2218"/>
    <rect x="30" y="27" width="3" height="14" fill="#6F563E"/>
    <rect x="18" y="26" width="10" height="3" fill="#4D3A29"/>
    <rect x="36" y="28" width="9" height="3" fill="#4D3A29"/>
    <rect x="4" y="46" width="56" height="8" fill="#8EB962"/>
    <rect x="0" y="48" width="64" height="8" fill="#CBE2B5" opacity="0.7"/>
    <rect x="10" y="47" width="3" height="2" fill="#FAF1C7"/>
    <rect x="18" y="49" width="2" height="2" fill="#F0A5B8"/>
    <rect x="46" y="47" width="3" height="2" fill="#CCBBE8"/>
    <rect x="52" y="50" width="2" height="2" fill="#FAF1C7"/>
  </svg>`;
}

const GUITAR_PALETTE: Readonly<Record<string, string>> = {
  O: '#2F273B',
  B: '#CCBBE8',
  L: '#E6E2F3',
  S: '#9B86C4',
  P: '#F9F6EE',
  M: '#C9D4D5',
  K: '#F0A5B8',
  W: '#C79C6E',
  H: '#4D3A29',
  T: '#FAF1C7'
};

export function pixelGuitarSvg(className = 'pixel-sprite pixel-sprite--icon'): string {
  const rows = [
    '............................',
    '.......................OO...',
    '......................OTHO..',
    '.....................OTHHO..',
    '....................OTHHTO..',
    '.....................OHHTO..',
    '....................OWWOO...',
    '...................OWWO.....',
    '..................OWWO......',
    '..........OOO....OWWO.......',
    '.........OBBBO..OWWO........',
    '........OBLBBO.OWWO.........',
    '.......OBBBBBOOWWO..........',
    '.......OBBBBPPPPWO..........',
    '.......OBBBBPPPPO.OOOO......',
    '......OBBBBBPPPPPOBBBBO.....',
    '....OOBBBBBPPOPPPBBBBBSO....',
    '...OBBBBBBBPPPOPPBBBBBSO....',
    '..OBBBBBBBMPPOPPPBBBBSSO....',
    '..OBBBBBBMMPPPKPPBBBSSO.....',
    '..OBBBBBBMMMPPPPBBBSSO......',
    '..OBBBBBBBBBBBBBBBSSO.......',
    '...OBBBBBBBBBBBBSSO.........',
    '....OBBBBBBBBBSSO...........',
    '.....OOOOOOOOOO.............',
    '............................',
    '............................',
    '............................'
  ];

  return renderPixelGrid(rows, GUITAR_PALETTE, {
    className,
    width: 56,
    height: 56
  });
}

export function pixelSketchbookSvg(className = 'pixel-sprite pixel-sprite--icon'): string {
  return `<svg class="${className}" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="4" y="4" width="15" height="16" fill="#2F273B"/>
    <rect x="5" y="5" width="13" height="14" fill="#F9F6EE"/>
    <rect x="5" y="5" width="2" height="14" fill="#CCBBE8"/>
    <rect x="8" y="8" width="8" height="1" fill="#5C516D"/>
    <rect x="8" y="11" width="6" height="1" fill="#5C516D"/>
    <rect x="8" y="14" width="7" height="2" fill="#CBE2B5"/>
    <rect x="15" y="13" width="5" height="2" fill="#FAF1C7"/>
    <rect x="19" y="13" width="2" height="2" fill="#F0A5B8"/>
    <rect x="14" y="14" width="1" height="1" fill="#2F273B"/>
  </svg>`;
}

export function pixelMangaSvg(className = 'pixel-sprite pixel-sprite--icon'): string {
  return `<svg class="${className}" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" fill="#2F273B"/>
    <rect x="4" y="6" width="7" height="12" fill="#F9F6EE"/>
    <rect x="13" y="6" width="7" height="12" fill="#E6E2F3"/>
    <rect x="11" y="6" width="2" height="12" fill="#5C516D"/>
    <rect x="5" y="8" width="5" height="4" fill="#CCBBE8"/>
    <rect x="5" y="13" width="5" height="3" fill="#CBE2B5"/>
    <rect x="14" y="8" width="5" height="3" fill="#F0D4DE"/>
    <rect x="14" y="12" width="5" height="4" fill="#A8D8EE"/>
  </svg>`;
}

export function pixelBallSvg(className = 'pixel-sprite pixel-sprite--icon'): string {
  return `<svg class="${className}" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="7" y="4" width="10" height="2" fill="#2F273B"/>
    <rect x="5" y="6" width="14" height="2" fill="#F9F6EE"/>
    <rect x="4" y="8" width="16" height="8" fill="#F9F6EE"/>
    <rect x="5" y="16" width="14" height="2" fill="#F9F6EE"/>
    <rect x="7" y="18" width="10" height="2" fill="#2F273B"/>
    <rect x="4" y="8" width="1" height="8" fill="#2F273B"/>
    <rect x="19" y="8" width="1" height="8" fill="#2F273B"/>
    <rect x="5" y="6" width="2" height="2" fill="#2F273B"/>
    <rect x="17" y="6" width="2" height="2" fill="#2F273B"/>
    <rect x="5" y="16" width="2" height="2" fill="#2F273B"/>
    <rect x="17" y="16" width="2" height="2" fill="#2F273B"/>
    <rect x="10" y="9" width="4" height="4" fill="#2F273B"/>
    <rect x="6" y="10" width="2" height="3" fill="#CCBBE8"/>
    <rect x="16" y="10" width="2" height="3" fill="#8EB962"/>
    <rect x="10" y="15" width="4" height="2" fill="#5C516D"/>
  </svg>`;
}

export function pixelPhoneTunerSvg(className = 'pixel-sprite pixel-sprite--icon'): string {
  return `<svg class="${className}" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
    <rect x="7" y="2" width="10" height="20" fill="#2F273B"/>
    <rect x="8" y="4" width="8" height="15" fill="#CBE2B5"/>
    <rect x="9" y="6" width="6" height="6" fill="#2E2218"/>
    <rect x="11" y="7" width="2" height="4" fill="#8EB962"/>
    <rect x="10" y="14" width="4" height="2" fill="#FAF1C7"/>
    <rect x="11" y="20" width="2" height="1" fill="#E6E2F3"/>
  </svg>`;
}

export function getShelfSprite(id: ShelfItemId): string {
  switch (id) {
    case 'guitar':
      return pixelGuitarSvg();
    case 'sketchbook':
      return pixelSketchbookSvg();
    case 'manga':
      return pixelMangaSvg();
    case 'sports':
      return pixelBallSvg();
    case 'games':
      return pixelCozyCatSvg('pixel-sprite pixel-sprite--shelf-cat');
  }
}

export function pixelLavenderBackdropSvg(className = 'site-backdrop__svg'): string {
  return renderLavenderBackdropSvg(className);
}
