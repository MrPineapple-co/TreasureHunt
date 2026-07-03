import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'className'> {
  variant?: Variant;
  children: ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-oxblood-400 via-oxblood-600 to-oxblood-800 text-parchment-50 shadow-shine border border-oxblood-800/60 [text-shadow:0_1px_1px_rgba(0,0,0,0.3)]',
  secondary:
    'bg-gradient-to-b from-gold-300 via-gold-400 to-gold-600 text-ink-900 shadow-shine border border-gold-700/50 [text-shadow:0_1px_0_rgba(255,255,255,0.35)]',
  ghost: 'bg-parchment-50/40 text-ink-800 border border-ink-500/50',
};

export function Button({ variant = 'primary', children, fullWidth, disabled, ...props }: ButtonProps) {
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      disabled={disabled}
      className={[
        'rounded-md px-6 py-3.5 font-display text-lg tracking-wide',
        'min-h-[48px] transition-opacity',
        fullWidth ? 'w-full' : '',
        disabled ? 'opacity-40' : 'active:opacity-90',
        variantStyles[variant],
      ].join(' ')}
      {...props}
    >
      {children}
    </motion.button>
  );
}
