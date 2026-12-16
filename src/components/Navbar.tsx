import { BookOpenCheck, Menu, Moon, Search, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { catalog } from '../lib/content';
import { useAppState } from '../lib/storage';

interface NavbarProps {
  onOpenSearch: () => void;
  onToggleSidebar?: () => void;
  showSidebarToggle?: boolean;
}

export function Navbar({
  onOpenSearch,
  onToggleSidebar,
  showSidebarToggle = false,
}: NavbarProps) {
  const { theme, toggleTheme, readLessons, quizResults } = useAppState();

  const totalLessons = catalog.allLessons.length;
  const completedCount = catalog.allLessons.filter((l) => {
    const q = quizResults[l.id];
    const passed = q ? q.bestScore / q.total >= 0.7 : false;
    return readLessons[l.id] || passed;
  }).length;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {showSidebarToggle && onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition-colors hover:border-border-strong hover:text-ink lg:hidden"
              aria-label="فتح قائمة الدروس"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
          )}

          <Link to="/" className="group flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-strong bg-surface font-mono text-xs font-bold text-accent transition-colors group-hover:border-accent/60">
              {'</>'}
            </span>
            <div className="leading-tight">
              <div className="text-sm font-bold tracking-tight text-ink">دليل الاحتراف</div>
              <div className="hidden font-mono text-[10px] tracking-wider text-ink-muted sm:block">
                ENGINEERING HANDBOOK
              </div>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {/* Search Trigger */}
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs text-ink-muted transition-colors hover:border-border-strong hover:text-ink sm:w-64 sm:justify-between"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">ابحث في الدروس والدهاليز...</span>
              <span className="sm:hidden">بحث</span>
            </span>
            <kbd className="hidden rounded border border-border bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-ink-muted sm:inline-block">
              Ctrl K
            </kbd>
          </button>

          {/* Real Progress Counter */}
          <Link
            to="/"
            title="نسبة إتمام الدروس"
            className="hidden items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-secondary transition-colors hover:border-border-strong hover:text-ink md:inline-flex"
          >
            <BookOpenCheck className="h-3.5 w-3.5 text-accent" />
            <span>
              {completedCount}/{totalLessons}
            </span>
          </Link>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
            aria-label={theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
            title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
