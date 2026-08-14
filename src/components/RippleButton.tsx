import { useState, useCallback, useRef, ReactNode, MouseEvent } from 'react';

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

  const handleClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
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
    [onClick],
  );

  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`relative overflow-hidden ${className}`}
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
