import { useRef } from 'react';
import { Check } from 'lucide-react';
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion';

interface CompletionToggleProps {
  completed: boolean;
  lessonTitle: string;
  onToggle: (e: React.MouseEvent<HTMLButtonElement>) => void;
  variant?: 'checkbox' | 'pill';
}

/**
 * Unified lesson completion control with >= 40x40px mobile hit area,
 * >= 3:1 control border contrast, and contextSafe GSAP feedback.
 */
export function CompletionToggle({
  completed,
  lessonTitle,
  onToggle,
  variant = 'checkbox',
}: CompletionToggleProps) {
  const btnRef = useRef<HTMLButtonElement>(null);

  const { contextSafe } = useGSAP({ scope: btnRef });

  const handleClick = contextSafe((e: React.MouseEvent<HTMLButtonElement>) => {
    onToggle(e);
    if (!prefersReducedMotion() && btnRef.current) {
      gsap.fromTo(
        btnRef.current,
        { scale: 0.88 },
        { scale: 1, duration: 0.28, ease: 'back.out(2.2)', overwrite: 'auto', clearProps: 'transform' }
      );
    }
  });

  if (variant === 'pill') {
    return (
      <button
        ref={btnRef}
        type="button"
        onClick={handleClick}
        aria-pressed={completed}
        className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-control)] border px-3.5 py-2 text-xs font-bold transition-colors ${
          completed
            ? 'border-success/55 bg-success/12 text-success'
            : 'border-control-border bg-surface text-ink-secondary hover:border-accent hover:text-ink'
        }`}
      >
        <span
          className={`flex h-4.5 w-4.5 items-center justify-center rounded border ${
            completed
              ? 'border-success bg-success text-success-ink'
              : 'border-control-border bg-bg'
          }`}
        >
          {completed && <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />}
        </span>
        <span>{completed ? 'مكتمل' : 'تحديد كمكتمل'}</span>
      </button>
    );
  }

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={handleClick}
      aria-pressed={completed}
      aria-label={
        completed ? `إلغاء إتمام درس ${lessonTitle}` : `تحديد درس ${lessonTitle} كمكتمل`
      }
      title={completed ? 'تم إتمام الدرس — اضغط للإلغاء' : 'تحديد الدرس كمكتمل'}
      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control)] transition-colors hover:bg-elevated/60"
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-[var(--radius-control)] border-2 transition-colors ${
          completed
            ? 'border-success bg-success text-success-ink'
            : 'border-control-border bg-bg hover:border-accent'
        }`}
      >
        {completed && <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />}
      </span>
    </button>
  );
}
