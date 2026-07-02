export type SealState = 'locked' | 'current' | 'restored';

const SEAL_SRC: Record<SealState, string> = {
  locked: '/assets/markers/seal-locked.svg',
  current: '/assets/markers/seal-current.svg',
  restored: '/assets/markers/seal-restored.svg',
};

interface SealIconProps {
  state?: SealState;
  size?: number;
  className?: string;
}

export function SealIcon({ state = 'current', size = 40, className }: SealIconProps) {
  return (
    <img
      src={SEAL_SRC[state]}
      width={size}
      height={size}
      alt=""
      draggable={false}
      className={className}
    />
  );
}
