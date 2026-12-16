import { ArrowRight, Check, FlaskConical, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { hasLab } from '../labs';
import { catalog } from '../lib/content';
import { useAppState } from '../lib/storage';
import { CategoryIcon } from './CategoryIcon';

interface LessonSidebarProps {
  categoryId: string;
  activeLessonId?: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function LessonSidebar({
  categoryId,
  activeLessonId,
  mobileOpen,
  onCloseMobile,
}: LessonSidebarProps) {
  const { readLessons, quizResults, toggleLessonRead } = useAppState();

  // Focus Mode: strictly display ONLY the active subject's lessons!
  const activeCategory = catalog.categories.find((c) => c.meta.id === categoryId);

  if (!activeCategory) return null;

  const { meta, lessons } = activeCategory;
  const completedCount = lessons.filter((l) => {
    const q = quizResults[l.id];
    return Boolean(readLessons[l.id] || (q ? q.bestScore / q.total >= 0.7 : false));
  }).length;
  const percent = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

  const content = (
    <nav className="space-y-5 p-4" aria-label={`دروس ${meta.name}`}>
      {/* Return to all subjects */}
      <Link
        to="/"
        onClick={onCloseMobile}
        className="inline-flex w-full items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
      >
        <ArrowRight className="h-3.5 w-3.5" />
        <span>العودة لكل المواد</span>
      </Link>

      {/* Focused Subject Header + Progress */}
      <div className="rounded-xl border border-border bg-surface p-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-bg"
            style={{ color: meta.accent }}
          >
            <CategoryIcon icon={meta.icon} className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <div className="text-sm font-extrabold text-ink">{meta.name}</div>
            <div className="font-mono text-[11px] text-ink-muted">
              وضع التركيز · {lessons.length} {lessons.length === 1 ? 'درس' : 'دروس'}
            </div>
          </div>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-ink-muted">تقدّمك في {meta.name}</span>
            <span className="font-mono font-semibold" style={{ color: meta.accent }}>
              {completedCount}/{lessons.length}
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${percent}%`, backgroundColor: meta.accent }}
            />
          </div>
        </div>
      </div>

      {/* Only this subject's lessons */}
      <div>
        <div className="mb-2 px-1 font-mono text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
          دروس {meta.name}
        </div>
        <ul className="space-y-1.5">
          {lessons.map((lesson) => {
            const isActive = lesson.id === activeLessonId;
            const result = quizResults[lesson.id];
            const passed = result ? result.bestScore / result.total >= 0.7 : false;
            const isChecked = Boolean(readLessons[lesson.id]);
            const isDone = isChecked || passed;

            return (
              <li
                key={lesson.id}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 transition-colors ${
                  isActive
                    ? 'border-accent/50 bg-elevated'
                    : 'border-transparent hover:border-border hover:bg-elevated/45'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleLessonRead(lesson.id)}
                  aria-pressed={isChecked}
                  aria-label={isChecked ? 'إلغاء الإنجاز' : 'تحديد كمكتمل'}
                  className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded border transition-colors ${
                    isDone
                      ? 'border-success bg-success text-bg'
                      : 'border-border-strong bg-bg text-transparent hover:border-accent'
                  }`}
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </button>

                <Link
                  to={`/lesson/${lesson.categoryId}/${lesson.slug}`}
                  onClick={onCloseMobile}
                  className="flex min-w-0 flex-1 items-center justify-between gap-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={`font-mono text-[11px] font-bold ${
                        isActive ? 'text-accent' : 'text-ink-muted'
                      }`}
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
                      className="h-3 w-3 shrink-0 text-ink-muted/70"
                      aria-label="معمل تفاعلي"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-72 shrink-0 border-l border-border bg-bg lg:block">
        <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto">
          {content}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/60 lg:hidden"
          onClick={onCloseMobile}
        >
          <div
            className="h-full w-80 max-w-[85vw] overflow-y-auto border-l border-border bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-sm font-bold text-ink">دروس {meta.name}</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-md p-1 text-ink-muted hover:bg-elevated hover:text-ink"
                aria-label="إغلاق القائمة"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
}
