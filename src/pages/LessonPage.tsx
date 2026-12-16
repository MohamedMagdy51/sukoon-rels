import { Suspense, useEffect, useState, type RefObject } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ClipboardCheck,
  Clock,
  FlaskConical,
  Home,
  ListTree,
  RotateCcw,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { CompletionToggle } from '../components/CompletionToggle';
import { LessonSidebar } from '../components/LessonSidebar';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { QuizEngine } from '../components/QuizEngine';
import { TableOfContents } from '../components/TableOfContents';
import { resolveCategoryMeta } from '../data/categories';
import { getQuizForLesson } from '../data/quizzes';
import { getLabComponent } from '../labs';
import { formatMinutes, formatQuestions } from '../lib/arabic';
import { catalog, getAdjacentLessons, getLessonByParams } from '../lib/content';
import { safeScrollAndFocus } from '../lib/motion';
import { useAppState } from '../lib/storage';

interface LessonPageProps {
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  menuTriggerRef: RefObject<HTMLButtonElement | null>;
}

interface LessonLocationState {
  headingId?: string;
}

export function LessonPage({
  sidebarOpen,
  onCloseSidebar,
  menuTriggerRef,
}: LessonPageProps) {
  const { categoryId, slug } = useParams();
  const location = useLocation();
  const lesson = getLessonByParams(categoryId, slug);
  const { isLessonCompleted, toggleLessonCompleted, recordLessonVisit } = useAppState();
  const [labKey, setLabKey] = useState(0);

  const locationState = location.state as LessonLocationState | null;

  useEffect(() => {
    if (!lesson) return;
    recordLessonVisit(lesson.categoryId, lesson.id);

    if (locationState?.headingId) {
      const frame = requestAnimationFrame(() => {
        const target = document.getElementById(locationState.headingId!);
        if (target) safeScrollAndFocus(target);
      });
      return () => cancelAnimationFrame(frame);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [lesson, locationState?.headingId, recordLessonVisit]);

  if (!lesson) {
    return (
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center"
      >
        <div className="font-mono text-sm text-accent">404</div>
        <h1 className="mt-2 text-2xl font-bold text-ink">الدرس غير موجود</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          تأكد من رابط الدرس أو ارجع إلى صفحة المواد لاختيار درس متاح.
        </p>
        <Link to="/" className="ui-btn-primary mt-6">
          <Home className="h-4 w-4" aria-hidden="true" />
          العودة إلى كل المواد
        </Link>
      </main>
    );
  }

  const category = resolveCategoryMeta(lesson.categoryId);
  const categoryRecord = catalog.categories.find((c) => c.meta.id === lesson.categoryId);
  const subjectLessons = categoryRecord?.lessons ?? [];
  const allSubjectCompleted =
    subjectLessons.length > 0 && subjectLessons.every((l) => isLessonCompleted(l.id));

  const LabComponent = getLabComponent(lesson.id);
  const quizQuestions = getQuizForLesson(lesson.id);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const completed = isLessonCompleted(lesson.id);

  function jumpTo(id: string) {
    safeScrollAndFocus(document.getElementById(id));
  }

  return (
    <div className="mx-auto flex max-w-[1440px]">
      <LessonSidebar
        categoryId={lesson.categoryId}
        activeLessonId={lesson.id}
        mobileOpen={sidebarOpen}
        onCloseMobile={onCloseSidebar}
        returnFocusRef={menuTriggerRef}
      />

      <main
        id="main-content"
        tabIndex={-1}
        className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12"
      >
        <article className="mx-auto max-w-[66ch]">
          {/* Breadcrumbs: All Subjects / Subject Page / Lesson # */}
          <nav
            aria-label="مسار التنقل"
            className="mb-4 flex flex-wrap items-center gap-2 text-xs text-ink-muted"
          >
            <Link to="/" className="transition-colors hover:text-ink">
              كل المواد
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              to={`/subject/${category.id}`}
              className="inline-flex items-center gap-1.5 font-semibold text-ink-secondary transition-colors hover:text-ink"
            >
              <CategoryIcon
                icon={category.icon}
                className="h-3.5 w-3.5"
                style={{ color: category.accent }}
              />
              {category.name}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-mono font-bold" style={{ color: category.accent }}>
              الدرس {lesson.number}
            </span>
          </nav>

          {/* Editorial Lesson Masthead — H1 cleanly dominates .editorial-prose H2 at all viewports */}
          <header className="mb-8 border-b border-border pb-6">
            <h1 className="text-3xl font-extrabold leading-snug text-ink sm:text-4xl">
              {lesson.title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                <span className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-surface px-3">
                  <Clock className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  <span>{formatMinutes(lesson.readingMinutes)} قراءة</span>
                </span>

                {LabComponent && (
                  <button
                    type="button"
                    onClick={() => jumpTo('interactive-lab')}
                    className="ui-btn"
                  >
                    <FlaskConical className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>المعمل العملي</span>
                  </button>
                )}

                {quizQuestions && (
                  <button
                    type="button"
                    onClick={() => jumpTo('lesson-quiz')}
                    className="ui-btn"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span>الاختبار ({formatQuestions(quizQuestions.length)})</span>
                  </button>
                )}
              </div>

              <CompletionToggle
                completed={completed}
                lessonTitle={lesson.title}
                onToggle={() => toggleLessonCompleted(lesson.id)}
                variant="pill"
              />
            </div>

            {/* Collapsible Inline TOC for mobile, tablet, and laptops below xl */}
            {lesson.headings.length > 0 && (
              <details className="mt-5 rounded-[var(--radius-control)] border border-border bg-surface xl:hidden">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-4 py-2.5 text-xs font-bold text-ink">
                  <span className="inline-flex items-center gap-2">
                    <ListTree className="h-4 w-4 text-accent" aria-hidden="true" />
                    <span>محتويات هذا الدرس ({lesson.headings.length})</span>
                  </span>
                  <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                </summary>
                <ul className="space-y-1 border-t border-border px-4 py-3 text-xs">
                  {lesson.headings.map((h) => (
                    <li key={h.id}>
                      <button
                        type="button"
                        onClick={() => jumpTo(h.id)}
                        className={`block min-h-9 w-full cursor-pointer py-1 text-start text-ink-secondary transition-colors hover:text-accent ${
                          h.level === 3 ? 'ps-4' : 'font-semibold text-ink'
                        }`}
                      >
                        {h.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </header>

          {/* Deep Markdown Content */}
          <MarkdownRenderer markdown={lesson.bodyMarkdown} />

          {/* End-of-Reading Completion Bar (no scrolling back to top needed) */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
            <div className="text-sm font-semibold text-ink">
              {completed ? 'تم تسجيل إتمام هذا الدرس في تقدمك.' : 'هل أتممت قراءة وفهم هذا الدرس؟'}
            </div>
            <CompletionToggle
              completed={completed}
              lessonTitle={lesson.title}
              onToggle={() => toggleLessonCompleted(lesson.id)}
              variant="pill"
            />
          </div>

          {/* Interactive Practical Workbench (Distinct Recessed Editorial Framing) */}
          {LabComponent && (
            <section
              id="interactive-lab"
              tabIndex={-1}
              className="mt-14 scroll-mt-24 border-t-2 border-accent bg-elevated/35 p-5 sm:p-6"
            >
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4.5 w-4.5 text-accent" aria-hidden="true" />
                    <h2 className="text-lg font-bold text-ink">المعمل العملي التفاعلي</h2>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">
                    اختبر المفاهيم والأخطاء المشروحة في الدرس بشكل عملي مباشر.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLabKey((k) => k + 1)}
                  className="ui-btn"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>إعادة ضبط المعمل</span>
                </button>
              </div>

              <Suspense
                fallback={
                  <div className="flex h-64 items-center justify-center rounded-[var(--radius-control)] border border-border bg-bg font-mono text-xs text-ink-muted">
                    جاري تحميل المعمل التفاعلي...
                  </div>
                }
              >
                <LabComponent key={`${lesson.id}-${labKey}`} />
              </Suspense>
            </section>
          )}

          {/* Hard Senior Quiz (15 Questions) */}
          {quizQuestions && quizQuestions.length > 0 && (
            <div className="mt-14">
              <QuizEngine
                lessonId={lesson.id}
                lessonTitle={lesson.title}
                questions={quizQuestions}
                nextLesson={next}
                subjectId={category.id}
                subjectName={category.name}
              />
            </div>
          )}

          {/* Same-Subject Footer Navigation — collapses cleanly on single-lesson subjects */}
          <nav
            aria-label={`التنقل بين دروس ${category.name}`}
            className="mt-12 border-t border-border pt-8"
          >
            {!prev && !next ? (
              <Link
                to={`/subject/${category.id}`}
                className={`ui-surface group flex items-center justify-between p-4 transition-colors hover:border-border-strong ${
                  allSubjectCompleted ? 'border-success/45 bg-success/8' : ''
                }`}
              >
                <div>
                  <span className="text-xs text-ink-muted">
                    {allSubjectCompleted
                      ? `أتممت جميع دروس ${category.name}`
                      : `العودة إلى فهرس المادة`}
                  </span>
                  <div className="mt-0.5 text-sm font-bold text-ink group-hover:text-accent">
                    صفحة مسار {category.name}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-ink-muted group-hover:text-accent" aria-hidden="true" />
              </Link>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {prev ? (
                  <Link
                    to={`/lesson/${prev.categoryId}/${prev.slug}`}
                    className="ui-surface group flex flex-col p-4 transition-colors hover:border-border-strong hover:bg-elevated/45"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>الدرس السابق في {category.name}</span>
                    </span>
                    <span className="mt-1 text-sm font-bold text-ink group-hover:text-accent">
                      {prev.number} · {prev.title}
                    </span>
                  </Link>
                ) : (
                  <Link
                    to={`/subject/${category.id}`}
                    className="ui-surface group flex flex-col p-4 transition-colors hover:border-border-strong hover:bg-elevated/45"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>فهرس المادة</span>
                    </span>
                    <span className="mt-1 text-sm font-bold text-ink group-hover:text-accent">
                      العودة إلى صفحة {category.name}
                    </span>
                  </Link>
                )}

                {next ? (
                  <Link
                    to={`/lesson/${next.categoryId}/${next.slug}`}
                    className="ui-surface group flex flex-col items-end p-4 text-end transition-colors hover:border-border-strong hover:bg-elevated/45"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <span>الدرس التالي في {category.name}</span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="mt-1 text-sm font-bold text-ink group-hover:text-accent">
                      {next.number} · {next.title}
                    </span>
                  </Link>
                ) : (
                  <Link
                    to={`/subject/${category.id}`}
                    className={`ui-surface group flex flex-col items-end p-4 text-end transition-colors hover:border-border-strong ${
                      allSubjectCompleted ? 'border-success/45 bg-success/8' : ''
                    }`}
                  >
                    <span
                      className={`inline-flex items-center gap-1 text-xs ${
                        allSubjectCompleted ? 'text-success' : 'text-ink-muted'
                      }`}
                    >
                      <span>
                        {allSubjectCompleted
                          ? `أتممت جميع دروس ${category.name}`
                          : `نهاية دروس ${category.name} الحالية`}
                      </span>
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="mt-1 text-sm font-bold text-ink group-hover:text-accent">
                      العودة إلى صفحة {category.name}
                    </span>
                  </Link>
                )}
              </div>
            )}
          </nav>
        </article>
      </main>

      <TableOfContents
        headings={lesson.headings}
        hasInteractiveLab={Boolean(LabComponent)}
        hasQuiz={Boolean(quizQuestions && quizQuestions.length > 0)}
      />
    </div>
  );
}
