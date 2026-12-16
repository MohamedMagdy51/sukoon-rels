import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { resolveCategoryMeta } from '../data/categories';
import { catalog } from '../lib/content';
import { CategoryIcon } from './CategoryIcon';

interface SearchModalProps {
  isOpen: boolean;
  activeCategoryId?: string;
  onClose: () => void;
}

export function SearchModal({ isOpen, activeCategoryId, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [scopeToCurrent, setScopeToCurrent] = useState(Boolean(activeCategoryId));
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    setScopeToCurrent(Boolean(activeCategoryId));
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isOpen, activeCategoryId]);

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
        matchedHeading: undefined as string | undefined,
      }));
    }

    const matched: {
      lesson: (typeof catalog.allLessons)[number];
      category: (typeof catalog.categories)[number]['meta'];
      matchedHeading?: string;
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
          matchedHeading: headingHit?.text,
        });
      }
    }

    return matched;
  }, [query, scopeToCurrent, activeCategoryId]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, scopeToCurrent]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, Math.max(0, results.length - 1)));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        const pick = results[activeIndex];
        navigate(`/lesson/${pick.lesson.categoryId}/${pick.lesson.slug}`);
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex, navigate, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="بحث سريع في الدروس"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-border-strong bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <Search className="h-4.5 w-4.5 shrink-0 text-ink-muted" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              scopeToCurrent && activeCategoryMeta
                ? `ابحث داخل دروس ${activeCategoryMeta.name} فقط...`
                : 'ابحث عن مفهوم، دهليز، Hook، Shader، أو Bug...'
            }
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-ink-muted transition-colors hover:bg-elevated hover:text-ink"
            aria-label="إغلاق البحث"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scope switcher when inside a specific subject */}
        {activeCategoryMeta && (
          <div className="flex items-center gap-2 border-b border-border bg-elevated/40 px-4 py-2 text-xs">
            <button
              type="button"
              onClick={() => setScopeToCurrent(true)}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                scopeToCurrent
                  ? 'bg-accent text-accent-ink'
                  : 'text-ink-secondary hover:bg-elevated hover:text-ink'
              }`}
            >
              داخل {activeCategoryMeta.name} فقط
            </button>
            <button
              type="button"
              onClick={() => setScopeToCurrent(false)}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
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
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        navigate(`/lesson/${item.lesson.categoryId}/${item.lesson.slug}`);
                        onClose();
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-right transition-colors ${
                        isSelected ? 'bg-elevated text-ink' : 'text-ink-secondary hover:bg-elevated/60'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-bg"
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
                            {item.matchedHeading ? ` · ${item.matchedHeading}` : ''}
                          </p>
                        </div>
                      </div>
                      <ArrowLeft className="h-4 w-4 shrink-0 text-ink-muted" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-elevated/50 px-4 py-2 text-[11px] text-ink-muted">
          <span>استخدم الأسهم للتنقل و Enter للفتح</span>
          <span className="font-mono">ESC للإغلاق</span>
        </div>
      </div>
    </div>
  );
}
