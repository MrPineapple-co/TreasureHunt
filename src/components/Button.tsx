import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'className'> {
  variant?: Variant;
  children: ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<Variant, string> = {
  primary: 'bg-oxblood-600 text-parchment-50 shadow-raised',
  secondary: 'bg-gold-400 text-ink-900 shadow-card',
  ghost: 'bg-transparent text-ink-700 border border-ink-400/40',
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
