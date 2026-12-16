import { useEffect, useRef, type RefObject } from 'react';
import { ArrowRight, FlaskConical, LayoutGrid, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { hasLab } from '../labs';
import { formatLessons } from '../lib/arabic';
import { catalog } from '../lib/content';
import { useAppState } from '../lib/storage';
import { CategoryIcon } from './CategoryIcon';
import { CompletionToggle } from './CompletionToggle';
import { ProgressBar } from './ProgressBar';

interface LessonSidebarProps {
  categoryId: string;
  activeLessonId?: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function LessonSidebar({
  categoryId,
  activeLessonId,
  mobileOpen,
  onCloseMobile,
  returnFocusRef,
}: LessonSidebarProps) {
  const { isLessonCompleted, toggleLessonCompleted } = useAppState();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  const activeCategory = catalog.categories.find((c) => c.meta.id === categoryId);

  // Accessible mobile drawer: Escape close, focus move on open, Tab trap, focus return on close
  useEffect(() => {
    if (mobileOpen) {
      wasOpenRef.current = true;
      const frame = requestAnimationFrame(() => closeBtnRef.current?.focus());

      function handleKeyDown(e: KeyboardEvent) {
        if (e.key === 'Escape') {
          e.preventDefault();
          onCloseMobile();
          return;
        }
        if (e.key === 'Tab' && drawerRef.current) {
          const focusables = Array.from(
            drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
          );
          if (focusables.length === 0) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }

      window.addEventListener('keydown', handleKeyDown);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
  }, [mobileOpen, onCloseMobile, returnFocusRef]);

  if (!activeCategory) return null;

  const { meta, lessons } = activeCategory;
  const completedCount = lessons.filter((l) => isLessonCompleted(l.id)).length;
  const percent = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

  const content = (
    <nav className="space-y-4 p-4" aria-label={`دروس ${meta.name}`}>
      <div className="grid grid-cols-2 gap-1.5">
        <Link
          to={`/subject/${meta.id}`}
          onClick={onCloseMobile}
          className="ui-btn px-2.5"
        >
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span>صفحة {meta.name}</span>
        </Link>
        <Link to="/" onClick={onCloseMobile} className="ui-btn px-2.5">
          <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
          <span>كل المواد</span>
        </Link>
      </div>

      {/* Focused Subject Summary */}
      <div className="ui-surface p-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-bg"
            style={{ color: meta.accent }}
          >
            <CategoryIcon icon={meta.icon} className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-bold text-ink">{meta.name}</div>
            <div className="text-xs text-ink-muted">
              {completedCount} من {formatLessons(lessons.length)}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <ProgressBar
            percent={percent}
            label={`تقدمك في ${meta.name}`}
            color={meta.accent}
          />
        </div>
      </div>

      {/* Strictly Isolated Subject Lesson List */}
      <ul className="space-y-1">
        {lessons.map((lesson) => {
          const isActive = lesson.id === activeLessonId;
          const done = isLessonCompleted(lesson.id);

          return (
            <li
              key={lesson.id}
              className={`flex items-center gap-1 rounded-[var(--radius-control)] border ps-1 pe-2 transition-colors ${
                isActive
                  ? 'border-accent/55 bg-elevated'
                  : 'border-transparent hover:border-border hover:bg-elevated/45'
              }`}
            >
              <CompletionToggle
                completed={done}
                lessonTitle={lesson.title}
                onToggle={() => toggleLessonCompleted(lesson.id)}
              />

              <Link
                to={`/lesson/${lesson.categoryId}/${lesson.slug}`}
                onClick={onCloseMobile}
                aria-current={isActive ? 'page' : undefined}
                className="flex min-h-10 min-w-0 flex-1 items-center justify-between gap-2 py-2 text-xs"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="font-mono text-[11px] font-bold"
                    style={{ color: isActive ? meta.accent : 'var(--token-ink-muted)' }}
                  >
                    {lesson.number}
                  </span>
                  <span
                    className={`truncate ${
                      isActive ? 'font-bold text-ink' : 'font-medium text-ink-secondary'
                    }`}
                  >
                    {lesson.title}
                  </span>
                </span>

                {hasLab(lesson.id) && (
                  <FlaskConical
                    className="h-3.5 w-3.5 shrink-0 text-ink-muted"
                    aria-label="يحتوي معمل عملي"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );

  return (
    <>
      <aside className="hidden w-72 shrink-0 border-e border-border bg-bg lg:block">
        <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto">
          {content}
        </div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-scrim lg:hidden"
          onClick={onCloseMobile}
        >
          <div
            id="subject-sidebar-drawer"
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={`قائمة دروس ${meta.name}`}
            className="h-full w-80 max-w-[86vw] overflow-y-auto border-e border-border bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-sm font-bold text-ink">دروس {meta.name}</span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onCloseMobile}
                className="ui-btn-icon"
                aria-label="إغلاق القائمة"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
}
