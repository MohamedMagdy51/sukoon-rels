import { useEffect, useState } from 'react';
import { ClipboardCheck, FlaskConical } from 'lucide-react';
import { safeScrollAndFocus } from '../lib/motion';
import type { LessonHeading } from '../types/content';

interface TableOfContentsProps {
  headings: LessonHeading[];
  hasInteractiveLab: boolean;
  hasQuiz: boolean;
}

export function TableOfContents({
  headings,
  hasInteractiveLab,
  hasQuiz,
}: TableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    const ids = [
      ...headings.map((h) => h.id),
      ...(hasInteractiveLab ? ['interactive-lab'] : []),
      ...(hasQuiz ? ['lesson-quiz'] : []),
    ];

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: '-90px 0px -70% 0px', threshold: 0 }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings, hasInteractiveLab, hasQuiz]);

  function scrollToId(id: string) {
    const el = document.getElementById(id);
    if (el) {
      safeScrollAndFocus(el);
      setActiveId(id);
    }
  }

  return (
    <aside aria-label="فهرس أقسام الدرس" className="hidden w-60 shrink-0 xl:block">
      <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto px-4 py-8">
        <div className="mb-3 text-xs font-bold text-ink-muted">في هذا الدرس</div>

        <ul className="space-y-1 border-s border-border ps-3 text-xs">
          {headings.map((h) => {
            const isActive = activeId === h.id;
            return (
              <li key={h.id}>
                <button
                  type="button"
                  onClick={() => scrollToId(h.id)}
                  className={`block w-full cursor-pointer py-1.5 text-start leading-snug transition-colors ${
                    h.level === 3 ? 'ps-3 text-[11.5px]' : ''
                  } ${
                    isActive
                      ? 'font-bold text-accent'
                      : 'text-ink-muted hover:text-ink-secondary'
                  }`}
                >
                  {h.text}
                </button>
              </li>
            );
          })}
        </ul>

        {(hasInteractiveLab || hasQuiz) && (
          <div className="mt-5 space-y-1.5 border-t border-border pt-4">
            {hasInteractiveLab && (
              <button
                type="button"
                onClick={() => scrollToId('interactive-lab')}
                className={`flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeId === 'interactive-lab'
                    ? 'bg-elevated text-accent'
                    : 'text-ink-secondary hover:bg-elevated/60 hover:text-ink'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>المعمل العملي التفاعلي</span>
              </button>
            )}
            {hasQuiz && (
              <button
                type="button"
                onClick={() => scrollToId('lesson-quiz')}
                className={`flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeId === 'lesson-quiz'
                    ? 'bg-elevated text-accent'
                    : 'text-ink-secondary hover:bg-elevated/60 hover:text-ink'
                }`}
              >
                <ClipboardCheck className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                <span>اختبار الفهم</span>
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
