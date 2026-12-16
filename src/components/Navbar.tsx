import type { RefObject } from 'react';
import { BookOpenCheck, Menu, Moon, Search, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { catalog } from '../lib/content';
import { useAppState } from '../lib/storage';

interface NavbarProps {
  searchTriggerRef: RefObject<HTMLButtonElement | null>;
  menuTriggerRef: RefObject<HTMLButtonElement | null>;
  onOpenSearch: () => void;
  onToggleSidebar?: () => void;
  showSidebarToggle?: boolean;
  sidebarOpen?: boolean;
  isIsolatedView?: boolean;
}

function EditorialBrandSeal() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="h-8 w-8 shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="5"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.25"
      />
      <path
        d="M8 9H24M8 16H20M8 23H15"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="22.5" cy="22.5" r="2.5" fill="var(--token-accent)" />
    </svg>
  );
}

export function Navbar({
  searchTriggerRef,
  menuTriggerRef,
  onOpenSearch,
  onToggleSidebar,
  showSidebarToggle = false,
  sidebarOpen = false,
  isIsolatedView = false,
}: NavbarProps) {
  const { theme, toggleTheme, isLessonCompleted } = useAppState();

  const totalLessons = catalog.allLessons.length;
  const completedCount = catalog.allLessons.filter((l) => isLessonCompleted(l.id)).length;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          {showSidebarToggle && onToggleSidebar && (
            <button
              ref={menuTriggerRef}
              type="button"
              onClick={onToggleSidebar}
              aria-expanded={sidebarOpen}
              aria-controls="subject-sidebar-drawer"
              className="ui-btn-icon lg:hidden"
              aria-label="فتح قائمة دروس المادة"
            >
              <Menu className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          )}

          <Link to="/" className="group flex min-w-0 items-center gap-2.5 text-ink">
            <EditorialBrandSeal />
            <div className="min-w-0 leading-tight">
              <div className="truncate font-heading text-sm font-bold text-ink transition-colors group-hover:text-accent">
                دليل الاحتراف
              </div>
              <div className="hidden text-xs text-ink-muted sm:block">موسوعة هندسة البرمجيات</div>
            </div>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            ref={searchTriggerRef}
            type="button"
            onClick={onOpenSearch}
            className="ui-btn justify-between px-3 sm:w-60"
            aria-label="فتح البحث السريع في الدروس"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
              <span className="hidden sm:inline">ابحث في الدروس...</span>
              <span className="sm:hidden">بحث</span>
            </span>
            <kbd
              dir="ltr"
              className="hidden rounded border border-border bg-elevated px-1.5 py-0.5 font-mono text-[11px] text-ink-muted sm:inline-block"
            >
              Ctrl K
            </kbd>
          </button>

          {/* Only show global counter on Home to preserve strict subject isolation inside Subject/Lesson views */}
          {!isIsolatedView && (
            <div
              title="الدروس المكتملة من إجمالي المسارات"
              className="hidden min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface px-2.5 font-mono text-xs text-ink-secondary md:inline-flex"
            >
              <BookOpenCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <bdi dir="ltr">
                {completedCount}/{totalLessons}
              </bdi>
            </div>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="ui-btn-icon"
            aria-label={theme === 'dark' ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن'}
            title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
