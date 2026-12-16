import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Home,
  Play,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { CompletionToggle } from '../components/CompletionToggle';
import { ProgressBar } from '../components/ProgressBar';
import { getQuizForLesson } from '../data/quizzes';
import { hasLab } from '../labs';
import { formatLessons, formatMinutes, formatQuestions } from '../lib/arabic';
import { catalog } from '../lib/content';
import { useAppState } from '../lib/storage';

interface UndoToastState {
  lessonId: string;
  title: string;
  previousState: boolean;
}

export function SubjectPage() {
  const { categoryId } = useParams();
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [undoToast, setUndoToast] = useState<UndoToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const {
    isLessonCompleted,
    setLessonCompleted,
    toggleLessonCompleted,
    quizResults,
    lastVisitedByCategory,
    resetCategoryProgress,
  } = useAppState();

  useEffect(() => {
    setFilter('all');
    setConfirmReset(false);
    setUndoToast(null);
  }, [categoryId]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const category = catalog.categories.find(
    (c) => c.meta.id === categoryId?.toLowerCase()
  );

  if (!category) {
    return (
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex min-h-[65vh] max-w-lg flex-col items-center justify-center px-4 text-center"
      >
        <div className="font-mono text-sm text-accent">404</div>
        <h1 className="mt-2 text-2xl font-bold text-ink">المادة غير موجودة</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          ارجع إلى صفحة المواد الرئيسية لاختيار إحدى المواد المتاحة.
        </p>
        <Link to="/" className="ui-btn-primary mt-6">
          <Home className="h-4 w-4" aria-hidden="true" />
          العودة إلى كل المواد
        </Link>
      </main>
    );
  }

  const { meta, lessons } = category;
  const doneCount = lessons.filter((l) => isLessonCompleted(l.id)).length;
  const pendingCount = lessons.length - doneCount;
  const percent = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;

  const lastVisitedId = lastVisitedByCategory[meta.id];
  const lastVisitedLesson = lessons.find((l) => l.id === lastVisitedId);
  const firstPendingLesson = lessons.find((l) => !isLessonCompleted(l.id));
  const resumeLesson =
    (lastVisitedLesson && !isLessonCompleted(lastVisitedLesson.id)
      ? lastVisitedLesson
      : firstPendingLesson) ?? lessons[0];

  const visibleLessons = lessons.filter((l) => {
    const done = isLessonCompleted(l.id);
    if (filter === 'pending') return !done;
    if (filter === 'done') return done;
    return true;
  });

  function handleToggleCheck(
    e: React.MouseEvent<HTMLButtonElement>,
    lessonId: string,
    title: string
  ) {
    e.preventDefault();
    e.stopPropagation();
    const wasDone = isLessonCompleted(lessonId);
    toggleLessonCompleted(lessonId);

    // If an active filter hides the toggled row, give an immediate Undo recovery path
    if (filter !== 'all') {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setUndoToast({ lessonId, title, previousState: wasDone });
      toastTimerRef.current = window.setTimeout(() => setUndoToast(null), 5000);
    }
  }

  function handleUndo() {
    if (!undoToast) return;
    setLessonCompleted(undoToast.lessonId, undoToast.previousState);
    setUndoToast(null);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:py-11"
    >
      {/* Breadcrumb Back to Subject Boxes */}
      <nav aria-label="مسار التنقل" className="mb-6 flex items-center gap-2 text-xs text-ink-muted">
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-ink-secondary transition-colors hover:text-ink"
        >
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          كل المواد
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-bold text-ink">{meta.name}</span>
      </nav>

      {/* Stark Editorial Subject Masthead (Distinct from HomePage Boxes) */}
      <header className="border-b border-border pb-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <span
              className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-surface"
              style={{ color: meta.accent }}
            >
              <CategoryIcon icon={meta.icon} className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-semibold" style={{ color: meta.accent }}>
                {meta.subtitle}
              </p>
              <h1 className="mt-1 text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
                {meta.name}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-secondary">
                {meta.description}
              </p>
            </div>
          </div>

          {resumeLesson && (
            <Link
              to={`/lesson/${resumeLesson.categoryId}/${resumeLesson.slug}`}
              className="ui-btn-primary shrink-0"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {doneCount === 0
                  ? `ابدأ درس ${resumeLesson.number}`
                  : doneCount < lessons.length
                  ? `أكمل من درس ${resumeLesson.number}`
                  : `راجع درس ${resumeLesson.number}`}
              </span>
            </Link>
          )}
        </div>

        {/* Dedicated Subject Progress Strip */}
        <div className="mt-6 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink">
              تقدّمك في {meta.name}: {doneCount} من {formatLessons(lessons.length)}
            </span>

            <div className="flex items-center gap-3">
              {doneCount > 0 && !confirmReset && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-ink-muted transition-colors hover:text-danger"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  تصفير التقدّم
                </button>
              )}
              {confirmReset && (
                <span className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetCategoryProgress(
                        meta.id,
                        lessons.map((l) => l.id)
                      );
                      setConfirmReset(false);
                    }}
                    className="cursor-pointer rounded bg-danger px-2 py-0.5 text-xs font-bold text-danger-ink"
                  >
                    تأكيد التصفير
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer text-xs text-ink-secondary hover:text-ink"
                  >
                    إلغاء
                  </button>
                </span>
              )}
              <span className="font-mono font-bold" style={{ color: meta.accent }}>
                <bdi dir="ltr">{percent}%</bdi>
              </span>
            </div>
          </div>

          <ProgressBar
            percent={percent}
            label={`تقدمك في مادة ${meta.name}`}
            color={meta.accent}
            heightClassName="h-2"
          />
        </div>
      </header>

      {/* Syllabus Controls */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-ink">فهرس الدروس</h2>

        <div className="ui-segmented" role="group" aria-label="تصفية الدروس">
          {[
            { id: 'all', label: `الكل (${lessons.length})` },
            { id: 'pending', label: `متبقٍ (${pendingCount})` },
            { id: 'done', label: `مكتمل (${doneCount})` },
          ].map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(item.id as typeof filter)}
                className={`ui-segmented-btn ${
                  active ? 'bg-elevated text-ink' : 'text-ink-muted hover:text-ink-secondary'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Undo Toast when toggling hides a row under active filter */}
      {undoToast && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border border-border-strong bg-elevated px-4 py-2.5 text-xs text-ink"
        >
          <span>
            تم {undoToast.previousState ? 'إلغاء إتمام' : 'تحديد'} درس &ldquo;{undoToast.title}
            &rdquo;.
          </span>
          <button
            type="button"
            onClick={handleUndo}
            className="cursor-pointer font-bold text-accent underline underline-offset-4"
          >
            تراجع
          </button>
        </div>
      )}

      {/* Hairline-Ruled Editorial Syllabus Ledger (Zero Card-in-Card Soup) */}
      {visibleLessons.length === 0 ? (
        <div className="mt-5 border-y border-border py-10 text-center">
          <p className="text-sm font-semibold text-ink">
            {filter === 'done'
              ? `لم تُحدد أي دروس كمكتملة في ${meta.name} بعد.`
              : `أتممت جميع دروس ${meta.name} المتاحة حالياً.`}
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="ui-btn mt-4"
          >
            عرض كل دروس {meta.name}
          </button>
        </div>
      ) : (
        <ol className="mt-4 divide-y divide-border border-y border-border">
          {visibleLessons.map((lesson) => {
            const quiz = getQuizForLesson(lesson.id);
            const result = quizResults[lesson.id];
            const passed = result ? result.bestScore / result.total >= 0.7 : false;
            const completed = isLessonCompleted(lesson.id);
            const labAvailable = hasLab(lesson.id);

            return (
              <li
                key={lesson.id}
                className="flex items-start gap-2 py-4 transition-colors hover:bg-surface/65 sm:items-center sm:px-2"
              >
                {/* 40x40px Accessible Completion Checkbox */}
                <CompletionToggle
                  completed={completed}
                  lessonTitle={lesson.title}
                  onToggle={(e) => handleToggleCheck(e, lesson.id, lesson.title)}
                />

                {/* Lesson Row Body */}
                <Link
                  to={`/lesson/${lesson.categoryId}/${lesson.slug}`}
                  className="group flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span
                        className="font-mono text-xs font-bold"
                        style={{ color: meta.accent }}
                      >
                        {lesson.number}
                      </span>

                      <h3
                        className={`text-base font-bold leading-snug transition-colors sm:text-lg ${
                          completed
                            ? 'text-ink-secondary line-through decoration-success/60 group-hover:text-ink'
                            : 'text-ink group-hover:text-accent'
                        }`}
                      >
                        {lesson.title}
                      </h3>

                      {completed && (
                        <span className="text-xs font-semibold text-success">· مكتمل</span>
                      )}
                    </div>

                    <p className="mt-1 line-clamp-1 text-sm text-ink-secondary">
                      {lesson.excerpt}
                    </p>
                  </div>

                  {/* Clean Tabular Metadata (No Boxed Chip Soup) */}
                  <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{formatMinutes(lesson.readingMinutes)}</span>
                    </span>

                    {labAvailable && (
                      <span className="inline-flex items-center gap-1 text-ink-secondary">
                        <FlaskConical className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        <span>معمل عملي</span>
                      </span>
                    )}

                    {quiz && (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          result
                            ? passed
                              ? 'text-success'
                              : 'text-accent'
                            : 'text-ink-secondary'
                        }`}
                      >
                        {result ? (
                          <>
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                            <bdi dir="ltr" className="font-mono">
                              {result.bestScore}/{result.total}
                            </bdi>
                          </>
                        ) : (
                          <>
                            <ClipboardCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                            <span>{formatQuestions(quiz.length)}</span>
                          </>
                        )}
                      </span>
                    )}

                    <ArrowLeft
                      className="h-4 w-4 text-ink-muted transition-transform group-hover:-translate-x-1 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </main>
  );
}
