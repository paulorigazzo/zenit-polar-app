import { useState, useCallback, useRef, ReactNode, MouseEvent } from 'react';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';

type Ripple = { id: number; x: number; y: number };

type RippleButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  ariaLabel?: string;
};

export function RippleButton({
  children,
  onClick,
  className = '',
  disabled = false,
  ariaLabel,
}: RippleButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);
  const reducedMotion = usePrefersReducedMotion();

  const handleClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      if (reducedMotion) {
        onClick?.();
        return;
      }
      const rect = e.currentTarget.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      const id = nextId.current++;
      setRipples((r) => [...r, { id, x, y }]);
      setTimeout(() => {
        setRipples((r) => r.filter((rip) => rip.id !== id));
      }, 600);
      onClick?.();
    },
    [onClick, reducedMotion],
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`relative overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${className}`}
    >
      {ripples.map((r) => (
        <span
          key={r.id}
          className="absolute rounded-full bg-white/30 pointer-events-none animate-ripple"
          style={{
            left: r.x,
            top: r.y,
            width: '40px',
            height: '40px',
          }}
        />
      ))}
      <span className="relative z-10 flex items-center justify-center gap-2 w-full h-full">
        {children}
      </span>
    </button>
  );
}
