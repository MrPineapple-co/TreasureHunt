/**
 * 8 irregular, gapless mosaic pieces partitioning a rectangle (0-100
 * percentage coordinate space), used to clip the grimy painting layer so
 * each piece can be peeled away independently as its stop is solved. The
 * three interior "fault lines" (2 rows x 4 columns) are hand-jittered
 * zigzags rather than straight grid lines, and adjacent pieces share exact
 * vertices at every seam so there are never any gaps or overlaps.
 *
 * Index order matches tileIndex in data/route.config.ts: reading order,
 * left-to-right then top-to-bottom (0-3 top row, 4-7 bottom row).
 *
 * Single source of truth as point tuples — both the CSS clip-path (to mask
 * the image) and the SVG polygon outline (to draw a border tracing that
 * exact same jagged shape) are derived from these so they can never drift
 * apart from each other.
 */
export const MOSAIC_POINTS: [number, number][][] = [
  [[0, 0], [22, 0], [31, 22], [27, 54], [0, 48]],
  [[22, 0], [48, 0], [57, 24], [52, 44], [27, 54], [31, 22]],
  [[48, 0], [78, 0], [69, 26], [73, 56], [52, 44], [57, 24]],
  [[78, 0], [100, 0], [100, 49], [73, 56], [69, 26]],
  [[0, 48], [27, 54], [18, 76], [24, 100], [0, 100]],
  [[27, 54], [52, 44], [44, 72], [53, 100], [24, 100], [18, 76]],
  [[52, 44], [73, 56], [81, 74], [77, 100], [53, 100], [44, 72]],
  [[73, 56], [100, 49], [100, 100], [77, 100], [81, 74]],
];

export const MOSAIC_CLIP_PATHS: string[] = MOSAIC_POINTS.map(
  (points) => `polygon(${points.map(([x, y]) => `${x}% ${y}%`).join(', ')})`,
);

export const MOSAIC_SVG_POINTS: string[] = MOSAIC_POINTS.map((points) => points.map(([x, y]) => `${x},${y}`).join(' '));
