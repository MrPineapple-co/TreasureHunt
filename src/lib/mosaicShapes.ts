/**
 * 8 irregular, gapless mosaic pieces partitioning a rectangle (percentage
 * coordinates), used to clip the grimy painting layer so each piece can be
 * peeled away independently as its stop is solved. The three interior
 * "fault lines" (2 rows x 4 columns) are hand-jittered zigzags rather than
 * straight grid lines, and adjacent pieces share exact vertices at every
 * seam so there are never any gaps or overlaps — no borders needed.
 *
 * Index order matches tileIndex in data/route.config.ts: reading order,
 * left-to-right then top-to-bottom (0-3 top row, 4-7 bottom row).
 */
export const MOSAIC_CLIP_PATHS: string[] = [
  'polygon(0% 0%, 22% 0%, 31% 22%, 27% 54%, 0% 48%)',
  'polygon(22% 0%, 48% 0%, 57% 24%, 52% 44%, 27% 54%, 31% 22%)',
  'polygon(48% 0%, 78% 0%, 69% 26%, 73% 56%, 52% 44%, 57% 24%)',
  'polygon(78% 0%, 100% 0%, 100% 49%, 73% 56%, 69% 26%)',
  'polygon(0% 48%, 27% 54%, 18% 76%, 24% 100%, 0% 100%)',
  'polygon(27% 54%, 52% 44%, 44% 72%, 53% 100%, 24% 100%, 18% 76%)',
  'polygon(52% 44%, 73% 56%, 81% 74%, 77% 100%, 53% 100%, 44% 72%)',
  'polygon(73% 56%, 100% 49%, 100% 100%, 77% 100%, 81% 74%)',
];
