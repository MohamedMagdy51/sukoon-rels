import { useRef } from 'react';
import { gsap, MOTION_NO_PREF_QUERY, useGSAP } from '../lib/motion';

interface ProgressBarProps {
  percent: number;
  label: string;
  color?: string;
  trackClassName?: string;
  heightClassName?: string;
}

/**
 * Shared GPU-composited progress bar using scaleX (origin-right for RTL)
 * with full ARIA progressbar semantics and reduced-motion compliance.
 */
export function ProgressBar({
  percent,
  label,
  color = 'var(--token-accent)',
  trackClassName = 'bg-elevated',
  heightClassName = 'h-1.5',
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const fillRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!fillRef.current) return;
      const targetScale = clamped / 100;
      const mm = gsap.matchMedia();

      mm.add(MOTION_NO_PREF_QUERY, () => {
        gsap.to(fillRef.current, {
          scaleX: targetScale,
          duration: 0.4,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(fillRef.current, { scaleX: targetScale });
      });
    },
    { dependencies: [clamped], revertOnUpdate: true }
  );

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={`w-full overflow-hidden rounded-full ${heightClassName} ${trackClassName}`}
    >
      <div
        ref={fillRef}
        className="h-full w-full origin-right rounded-full"
        style={{
          backgroundColor: color,
          transform: `scaleX(${clamped / 100})`,
        }}
      />
    </div>
  );
}
