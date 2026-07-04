/**
 * Single source of truth for the visual language of "The Burning Truth".
 * Victorian conspiracy / art-restoration mood: aged parchment, sepia ink,
 * oxblood + antique-gold accents, muted teal water.
 *
 * tailwind.config.ts reads this file directly so there is exactly one
 * place to retune the palette/type scale/spacing/radii/shadows.
 */

export const colors = {
  parchment: {
    50: '#fdfbf6',
    100: '#f8f1e2', // primary app background
    200: '#f0e4c8',
    300: '#e4d3a8',
    400: '#d3ba7f',
  },
  ink: {
    // sepia/umber text + line-work
    400: '#6b5539',
    500: '#4f3d29', // secondary text/captions — darkened from the original 5c4a35 for better contrast on parchment
    600: '#4a3b2a',
    700: '#3a2e21',
    800: '#2b1d12', // near-black heading ink
    900: '#1c130b',
  },
  oxblood: {
    300: '#c06d5f', // gradient highlight
    400: '#a8483f',
    500: '#8c3a32',
    600: '#712c26', // primary accent / danger / seal wax
    700: '#59211c',
    800: '#421812', // gradient depth
  },
  gold: {
    300: '#e8cd8a',
    400: '#d4af5a', // antique-gold accent, CTAs, tile borders
    500: '#b8913e',
    600: '#8f6e2c',
    700: '#6b5220', // gradient depth
  },
  teal: {
    400: '#6b9a95',
    500: '#4f7f7a', // muted water / secondary accent
    600: '#3b615d',
    700: '#2a4643',
  },
  overlay: {
    scrim: 'rgba(28, 19, 11, 0.55)', // map/sheet backdrop
    glass: 'rgba(248, 241, 226, 0.72)', // frosted sheet fill
  },
} as const;

export const fontFamily = {
  // Stand-ins for pre-beta: a serif display stack and a humanist sans stack.
  // TODO: self-host real faces (e.g. Playfair Display + Source Sans 3) in
  // public/fonts and swap these for @font-face families of the same name.
  display: ['"Iowan Old Style"', '"Palatino Linotype"', 'Georgia', 'serif'],
  body: ['"Seravek"', '"Gill Sans Nova"', '-apple-system', 'system-ui', 'sans-serif'],
};

// Modular scale, ratio ~1.25 (major third), base 16px.
type FontSizeEntry = [string, { lineHeight: string }];
export const fontSize: Record<string, FontSizeEntry> = {
  xs: ['0.75rem', { lineHeight: '1.4' }],
  sm: ['0.875rem', { lineHeight: '1.5' }],
  base: ['1rem', { lineHeight: '1.6' }],
  lg: ['1.25rem', { lineHeight: '1.5' }],
  xl: ['1.5625rem', { lineHeight: '1.4' }],
  '2xl': ['1.953rem', { lineHeight: '1.3' }],
  '3xl': ['2.441rem', { lineHeight: '1.2' }],
  '4xl': ['3.052rem', { lineHeight: '1.1' }],
};

// 4px base grid.
export const spacing = {
  safe: 'env(safe-area-inset-bottom, 0px)',
  'safe-top': 'env(safe-area-inset-top, 0px)',
} as const;

export const borderRadius = {
  sm: '0.375rem',
  md: '0.75rem',
  lg: '1.25rem',
  xl: '1.75rem', // bottom sheets
  full: '9999px',
} as const;

// Warm, low-contrast shadows (sepia-tinted, not pure black) for a tactile,
// physical-paper feel rather than a flat material-design look.
export const boxShadow = {
  card: '0 2px 8px rgba(43, 29, 18, 0.16), 0 1px 2px rgba(43, 29, 18, 0.1)',
  raised: '0 8px 24px rgba(43, 29, 18, 0.28), 0 2px 6px rgba(43, 29, 18, 0.18)',
  sheet: '0 -8px 32px rgba(28, 19, 11, 0.3)',
  seal: '0 1px 3px rgba(28, 19, 11, 0.35), inset 0 1px 1px rgba(255, 255, 255, 0.15)',
  // Embossed/glossy "old rustic shine": a bright top inset catching the
  // light plus a soft dark base, used on buttons and chips for tactility.
  shine: 'inset 0 1px 0 rgba(255, 255, 255, 0.35), inset 0 -2px 3px rgba(0, 0, 0, 0.25), 0 3px 10px rgba(28, 19, 11, 0.3)',
} as const;

export const motion = {
  spring: { type: 'spring', stiffness: 260, damping: 26 } as const,
  springSoft: { type: 'spring', stiffness: 180, damping: 22 } as const,
  easeOut: [0.16, 1, 0.3, 1] as const,
  durationMs: { fast: 200, base: 280, slow: 400 },
} as const;
