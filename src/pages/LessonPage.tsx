import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  FlaskConical,
  Home,
  ShieldAlert,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { LessonSidebar } from '../components/LessonSidebar';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { QuizEngine } from '../components/QuizEngine';
import { TableOfContents } from '../components/TableOfContents';
import { resolveCategoryMeta } from '../data/categories';
import { getQuizForLesson } from '../data/quizzes';
import { getLabComponent } from '../labs';
import { getAdjacentLessons, getLessonByParams } from '../lib/content';
import { useAppState } from '../lib/storage';

gsap.registerPlugin(useGSAP);

interface LessonPageProps {
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
}

export function LessonPage({ sidebarOpen, onCloseSidebar }: LessonPageProps) {
  const { categoryId, slug } = useParams();
  const lesson = getLessonByParams(categoryId, slug);
  const { readLessons, toggleLessonRead } = useAppState();
  const [labKey, setLabKey] = useState(0);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [categoryId, slug]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, (context) => {
        const reduce = context.conditions?.reduceMotion ?? false;
        gsap.from('.lesson-header-anim', {
          y: reduce ? 0 : 12,
          autoAlpha: 0,
          duration: reduce ? 0 : 0.4,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        });
      });
    },
    { scope: articleRef, dependencies: [categoryId, slug], revertOnUpdate: true }
  );

  if (!lesson) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="font-mono text-sm text-accent">404</div>
        <h1 className="mt-2 text-2xl font-bold text-ink">الدرس غير موجود</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          تأكد من رابط الدرس أو ارجع للفهرس الرئيسي لاختيار مفهوم من التصنيفات المتاحة.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-ink"
        >
          <Home className="h-4 w-4" />
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  const category = resolveCategoryMeta(lesson.categoryId);
  const LabComponent = getLabComponent(lesson.id);
  const quizQuestions = getQuizForLesson(lesson.id);
  const { prev, next } = getAdjacentLessons(lesson.id);
  const isRead = Boolean(readLessons[lesson.id]);

  function jumpTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="mx-auto flex max-w-[1440px]">
      {/* Right Sidebar: Focused ONLY on the active subject */}
      <LessonSidebar
        categoryId={lesson.categoryId}
        activeLessonId={lesson.id}
        mobileOpen={sidebarOpen}
        onCloseMobile={onCloseSidebar}
      />

      {/* Main Reading Canvas */}
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12">
        <article ref={articleRef} className="mx-auto max-w-[78ch]">
          {/* Breadcrumbs */}
          <nav
            aria-label="مسار التنقل"
            className="mb-5 flex flex-wrap items-center gap-2 text-xs text-ink-muted"
          >
            <Link to="/" className="transition-colors hover:text-ink">
              كل المواد
            </Link>
            <span>/</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-ink-secondary">
              <CategoryIcon
                icon={category.icon}
                className="h-3.5 w-3.5"
                style={{ color: category.accent }}
              />
              {category.name}
            </span>
            <span>/</span>
            <span className="font-mono font-bold text-accent">{lesson.number}</span>
          </nav>

          {/* Lesson Masthead */}
          <header className="lesson-header-anim mb-8 border-b border-border pb-7">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
              {lesson.fullTitle}
            </h1>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 font-mono">
                  <Clock className="h-3.5 w-3.5 text-ink-muted" />
                  {lesson.readingMinutes} دقائق قراءة
                </span>

                {LabComponent && (
                  <button
                    type="button"
                    onClick={() => jumpTo('interactive-lab')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 font-medium transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <FlaskConical className="h-3.5 w-3.5 text-accent" />
                    المعمل العملي
                  </button>
                )}

                {quizQuestions && (
                  <button
                    type="button"
                    onClick={() => jumpTo('lesson-quiz')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 py-1.5 font-medium transition-colors hover:border-accent/60 hover:text-accent"
                  >
                    <ShieldAlert className="h-3.5 w-3.5 text-accent" />
                    اختبار الفهم ({quizQuestions.length} سؤال)
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => toggleLessonRead(lesson.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  isRead
                    ? 'border-success/50 bg-success/15 text-success'
                    : 'border-border-strong bg-surface text-ink-secondary hover:border-accent hover:text-ink'
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                    isRead
                      ? 'border-success bg-success text-bg'
                      : 'border-border-strong bg-bg text-transparent'
                  }`}
                >
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
                {isRead ? 'خلصت الدرس ده' : 'علّم إني خلصته'}
              </button>
            </div>
          </header>

          {/* Full Deep Markdown Content */}
          <MarkdownRenderer markdown={lesson.bodyMarkdown} />

          {/* Interactive Practical Lab */}
          {LabComponent && (
            <section
              id="interactive-lab"
              className="mt-14 scroll-mt-24 overflow-hidden rounded-xl border border-border bg-surface"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-elevated/60 px-5 py-4 sm:px-6">
                <div>
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4.5 w-4.5 text-accent" />
                    <h2 className="text-lg font-extrabold text-ink">
                      المعمل العملي التفاعلي — جرّب الفكرة بعينك
                    </h2>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    بيئة تطبيقية حقيقية بتشغّل السيناريوهات والـ Bugs المذكورة في الشرح لحظياً.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLabKey((k) => k + 1)}
                  className="cursor-pointer rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-[11px] text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                >
                  Reset Lab
                </button>
              </div>

              <div className="p-5 sm:p-6">
                <Suspense
                  fallback={
                    <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-bg font-mono text-xs text-ink-muted">
                      جاري تحميل المعمل التفاعلي...
                    </div>
                  }
                >
                  <LabComponent key={`${lesson.id}-${labKey}`} />
                </Suspense>
              </div>
            </section>
          )}

          {/* Hard Senior Quiz (15 Questions) */}
          {quizQuestions && quizQuestions.length > 0 && (
            <div className="mt-12">
              <QuizEngine
                lessonId={lesson.id}
                lessonTitle={lesson.title}
                questions={quizQuestions}
              />
            </div>
          )}

          {/* Same-Subject Prev / Next Navigation Footer */}
          <nav
            aria-label={`التنقل بين دروس ${category.name}`}
            className="mt-12 grid gap-3 border-t border-border pt-8 sm:grid-cols-2"
          >
            {prev ? (
              <Link
                to={`/lesson/${prev.categoryId}/${prev.slug}`}
                className="group flex flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-elevated/50"
              >
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  <ArrowRight className="h-3.5 w-3.5" />
                  الدرس السابق في {category.name}
                </span>
                <span className="mt-1 text-sm font-bold text-ink group-hover:text-accent">
                  {prev.number} · {prev.title}
                </span>
              </Link>
            ) : (
              <Link
                to="/"
                className="group flex flex-col rounded-xl border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-elevated/50"
              >
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  <Home className="h-3.5 w-3.5" />
                  فهرس المواد
                </span>
                <span className="mt-1 text-sm font-bold text-ink group-hover:text-accent">
                  العودة للرئيسية
                </span>
              </Link>
            )}

            {next ? (
              <Link
                to={`/lesson/${next.categoryId}/${next.slug}`}
                className="group flex flex-col items-end rounded-xl border border-border bg-surface p-4 text-left transition-colors hover:border-border-strong hover:bg-elevated/50"
              >
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  الدرس التالي في {category.name}
                  <ArrowLeft className="h-3.5 w-3.5" />
                </span>
                <span className="mt-1 text-sm font-bold text-ink group-hover:text-accent">
                  {next.number} · {next.title}
                </span>
              </Link>
            ) : (
              <Link
                to="/"
                className="group flex flex-col items-end rounded-xl border border-success/35 bg-success/8 p-4 text-left transition-colors hover:border-success/60"
              >
                <span className="inline-flex items-center gap-1 text-xs text-success">
                  وصلت لآخر درس في {category.name}
                  <ArrowLeft className="h-3.5 w-3.5" />
                </span>
                <span className="mt-1 text-sm font-bold text-ink">
                  استعرض باقي المواد
                </span>
              </Link>
            )}
          </nav>
        </article>
      </main>

      {/* Left Sidebar (RTL Table of Contents) */}
      <TableOfContents
        headings={lesson.headings}
        hasInteractiveLab={Boolean(LabComponent)}
        hasQuiz={Boolean(quizQuestions && quizQuestions.length > 0)}
      />
    </div>
  );
}
