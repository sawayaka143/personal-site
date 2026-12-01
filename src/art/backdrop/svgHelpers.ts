/** Builds a crisp integer-aligned SVG rectangle element. */
export function rect(
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  opacity?: number
): string {
  const op = opacity !== undefined ? ` opacity="${opacity}"` : '';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${op}/>`;
}

/**
 * Renders a quantized pixel-art hill band across 0..width using horizontal run merging
 * so curves stay smooth without generating redundant SVG elements.
 */
export function renderSteppedHill(
  heights: readonly number[],
  stepWidth: number,
  bottomY: number,
  fill: string,
  crestFill?: string
): string {
  const parts: string[] = [];
  let i = 0;

  while (i < heights.length) {
    const y = heights[i]!;
    let span = 1;
    while (i + span < heights.length && heights[i + span] === y) {
      span += 1;
    }

    const x = i * stepWidth;
    const w = span * stepWidth;
    parts.push(rect(x, y, w, bottomY - y, fill));

    if (crestFill) {
      parts.push(rect(x, y, w, 1, crestFill));
    }

    i += span;
  }

  return parts.join('');
}
