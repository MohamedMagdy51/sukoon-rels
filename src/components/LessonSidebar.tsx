import { CheckCircle2, ChevronDown, FlaskConical, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { hasLab } from '../labs';
import { catalog } from '../lib/content';
import { useAppState } from '../lib/storage';
import { CategoryIcon } from './CategoryIcon';

interface LessonSidebarProps {
  activeLessonId?: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function LessonSidebar({
  activeLessonId,
  mobileOpen,
  onCloseMobile,
}: LessonSidebarProps) {
  const { readLessons, quizResults } = useAppState();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  function toggleCategory(id: string) {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const content = (
    <nav className="space-y-5 p-4" aria-label="فهرس المواد والدروس">
      {catalog.categories.map(({ meta, lessons }) => {
        const isCollapsed = collapsed[meta.id] ?? false;

        return (
          <div key={meta.id}>
            <button
              type="button"
              onClick={() => toggleCategory(meta.id)}
              className="mb-1.5 flex w-full items-center justify-between rounded-md px-2 py-1.5 text-right transition-colors hover:bg-elevated/70"
            >
              <span className="flex items-center gap-2">
                <CategoryIcon
                  icon={meta.icon}
                  className="h-4 w-4"
                  style={{ color: meta.accent }}
                />
                <span className="text-xs font-bold tracking-wide text-ink">{meta.name}</span>
                <span className="font-mono text-[11px] text-ink-muted">{lessons.length}</span>
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-ink-muted transition-transform ${
                  isCollapsed ? 'rotate-90' : ''
                }`}
              />
            </button>

            {!isCollapsed && (
              <ul className="space-y-0.5 border-r border-border pr-2.5 mr-2">
                {lessons.map((lesson) => {
                  const isActive = lesson.id === activeLessonId;
                  const result = quizResults[lesson.id];
                  const passed = result ? result.bestScore / result.total >= 0.7 : false;
                  const isDone = Boolean(readLessons[lesson.id] || passed);

                  return (
                    <li key={lesson.id}>
                      <Link
                        to={`/lesson/${lesson.categoryId}/${lesson.slug}`}
                        onClick={onCloseMobile}
                        className={`group flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs transition-colors ${
                          isActive
                            ? 'bg-elevated font-semibold text-ink'
                            : 'text-ink-secondary hover:bg-elevated/50 hover:text-ink'
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            className={`font-mono text-[11px] ${
                              isActive ? 'text-accent' : 'text-ink-muted'
                            }`}
                          >
                            {lesson.number}
                          </span>
                          <span className="truncate">{lesson.title}</span>
                        </span>

                        <span className="flex shrink-0 items-center gap-1">
                          {hasLab(lesson.id) && (
                            <FlaskConical
                              className="h-3 w-3 text-ink-muted/70"
                              aria-label="يحتوي معمل تفاعلي"
                            />
                          )}
                          {isDone && (
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-success"
                              aria-label="مكتمل"
                            />
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-68 shrink-0 border-l border-border bg-bg lg:block">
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
              <span className="text-sm font-bold text-ink">فهرس الدروس</span>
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
