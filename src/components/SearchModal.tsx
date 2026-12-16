import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { resolveCategoryMeta } from '../data/categories';
import { catalog } from '../lib/content';
import { CategoryIcon } from './CategoryIcon';

interface SearchModalProps {
  isOpen: boolean;
  activeCategoryId?: string;
  returnFocusRef?: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])';

export function SearchModal({
  isOpen,
  activeCategoryId,
  returnFocusRef,
  onClose,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [scopeToCurrent, setScopeToCurrent] = useState(Boolean(activeCategoryId));
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const wasOpenRef = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      setQuery('');
      setActiveIndex(0);
      setScopeToCurrent(Boolean(activeCategoryId));
      const frame = requestAnimationFrame(() => inputRef.current?.focus());
      return () => cancelAnimationFrame(frame);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      returnFocusRef?.current?.focus();
    }
  }, [isOpen, activeCategoryId, returnFocusRef]);

  const activeCategoryMeta = activeCategoryId ? resolveCategoryMeta(activeCategoryId) : undefined;

  const results = useMemo(() => {
    const pool =
      scopeToCurrent && activeCategoryId
        ? catalog.allLessons.filter((l) => l.categoryId === activeCategoryId)
        : catalog.allLessons;

    const q = query.trim().toLowerCase();
    if (!q) {
      return pool.map((lesson) => ({
        lesson,
        category: catalog.categories.find((c) => c.meta.id === lesson.categoryId)!.meta,
        matchedHeading: undefined as { id: string; text: string } | undefined,
      }));
    }

    const matched: {
      lesson: (typeof catalog.allLessons)[number];
      category: (typeof catalog.categories)[number]['meta'];
      matchedHeading?: { id: string; text: string };
    }[] = [];

    for (const lesson of pool) {
      const category = catalog.categories.find((c) => c.meta.id === lesson.categoryId)!.meta;
      const inTitle =
        lesson.title.toLowerCase().includes(q) ||
        lesson.fullTitle.toLowerCase().includes(q) ||
        category.name.toLowerCase().includes(q);
      const headingHit = lesson.headings.find((h) => h.text.toLowerCase().includes(q));
      const inBody = lesson.rawMarkdown.toLowerCase().includes(q);

      if (inTitle || headingHit || inBody) {
        matched.push({
          lesson,
          category,
          matchedHeading: headingHit ? { id: headingHit.id, text: headingHit.text } : undefined,
        });
      }
    }

    return matched;
  }, [query, scopeToCurrent, activeCategoryId]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, scopeToCurrent]);

  // Keep arrow-selected item scrolled into view inside the list
  useEffect(() => {
    itemRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);

  function openResult(item: (typeof results)[number]) {
    navigate(`/lesson/${item.lesson.categoryId}/${item.lesson.slug}`, {
      state: item.matchedHeading ? { headingId: item.matchedHeading.id } : undefined,
    });
    onClose();
  }

  // Accessible keyboard handling: Escape, Tab focus trap, arrows, and Enter ONLY from search input
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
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
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (
        e.key === 'Enter' &&
        document.activeElement === inputRef.current &&
        results[activeIndex]
      ) {
        e.preventDefault();
        openResult(results[activeIndex]);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-scrim px-4 pt-[10vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="بحث سريع في الدروس والعناوين"
    >
      <div
        ref={dialogRef}
        className="ui-surface w-full max-w-2xl overflow-hidden border-border-strong"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="h-4.5 w-4.5 shrink-0 text-ink-muted" aria-hidden="true" />
          <label htmlFor="handbook-search-input" className="sr-only">
            ابحث في عناوين ومحتوى الدروس
          </label>
          <input
            id="handbook-search-input"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              scopeToCurrent && activeCategoryMeta
                ? `ابحث في دروس ${activeCategoryMeta.name} (مثلاً: عنوان أو مفهوم)...`
                : 'ابحث في عناوين ومحتوى الدروس (مثلاً: Z-Fighting، key، Fiber)...'
            }
            className="ui-input border-0 bg-transparent px-2 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            className="ui-btn-icon shrink-0"
            aria-label="إغلاق البحث"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {activeCategoryMeta && (
          <div
            className="flex flex-wrap items-center gap-2 border-b border-border bg-elevated/40 px-4 py-2 text-xs"
            role="group"
            aria-label="نطاق البحث"
          >
            <button
              type="button"
              aria-pressed={scopeToCurrent}
              onClick={() => setScopeToCurrent(true)}
              className={`min-h-10 cursor-pointer rounded-[var(--radius-control)] px-3 py-1 font-semibold transition-colors ${
                scopeToCurrent
                  ? 'bg-accent text-accent-ink'
                  : 'text-ink-secondary hover:bg-elevated hover:text-ink'
              }`}
            >
              داخل {activeCategoryMeta.name} فقط
            </button>
            <button
              type="button"
              aria-pressed={!scopeToCurrent}
              onClick={() => setScopeToCurrent(false)}
              className={`min-h-10 cursor-pointer rounded-[var(--radius-control)] px-3 py-1 font-semibold transition-colors ${
                !scopeToCurrent
                  ? 'bg-accent text-accent-ink'
                  : 'text-ink-secondary hover:bg-elevated hover:text-ink'
              }`}
            >
              كل المواد
            </button>
          </div>
        )}

        <div className="max-h-[54vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-ink-muted">
              لا توجد نتائج مطابقة لـ &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((item, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <li key={item.lesson.id}>
                    <button
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => openResult(item)}
                      className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-control)] px-3.5 py-2.5 text-start transition-colors ${
                        isSelected
                          ? 'bg-elevated text-ink'
                          : 'text-ink-secondary hover:bg-elevated/60'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-bg"
                          style={{ color: item.category.accent }}
                        >
                          <CategoryIcon icon={item.category.icon} className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-ink-muted">
                              {item.lesson.number}
                            </span>
                            <span className="truncate text-sm font-semibold text-ink">
                              {item.lesson.title}
                            </span>
                          </div>
                          <p className="truncate text-xs text-ink-muted">
                            {item.category.name}
                            {item.matchedHeading ? ` · ${item.matchedHeading.text}` : ''}
                          </p>
                        </div>
                      </div>
                      <ArrowLeft className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-elevated/50 px-4 py-2 text-xs text-ink-muted">
          <span>استخدم الأسهم للتنقل و Enter للفتح</span>
          <span className="font-mono">ESC للإغلاق</span>
        </div>
      </div>
    </div>
  );
}
