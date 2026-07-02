import type { Config } from 'tailwindcss';
import { colors, fontFamily, fontSize, spacing, borderRadius, boxShadow } from './src/app/theme/tokens';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors,
      fontFamily,
      fontSize,
      spacing,
      borderRadius,
      boxShadow,
    },
  },
  plugins: [],
} satisfies Config;
