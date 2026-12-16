import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowLeft,
  Award,
  Check,
  Clock,
  FlaskConical,
  FolderPlus,
  ShieldAlert,
} from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { getQuizForLesson } from '../data/quizzes';
import { hasLab } from '../labs';
import { catalog } from '../lib/content';
import { useAppState } from '../lib/storage';

gsap.registerPlugin(useGSAP);

export function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { readLessons, quizResults, toggleLessonRead } = useAppState();
  const containerRef = useRef<HTMLElement>(null);

  const totalLessons = catalog.allLessons.length;
  const totalLabs = catalog.allLessons.filter((l) => hasLab(l.id)).length;
  const totalQuestions = catalog.allLessons.reduce(
    (sum, l) => sum + (getQuizForLesson(l.id)?.length ?? 0),
    0
  );

  const isLessonDone = (lessonId: string) => {
    const q = quizResults[lessonId];
    return Boolean(readLessons[lessonId] || (q ? q.bestScore / q.total >= 0.7 : false));
  };

  const completedCount = catalog.allLessons.filter((l) => isLessonDone(l.id)).length;
  const masteredCount = catalog.allLessons.filter((l) => {
    const q = quizResults[l.id];
    return q ? q.bestScore / q.total >= 0.7 : false;
  }).length;
  const progressPercent = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

  const visibleCategories =
    selectedCategory === 'all'
      ? catalog.categories
      : catalog.categories.filter((c) => c.meta.id === selectedCategory);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, (context) => {
        const reduce = context.conditions?.reduceMotion ?? false;
        gsap.from('.lesson-row-anim', {
          y: reduce ? 0 : 14,
          autoAlpha: 0,
          duration: reduce ? 0 : 0.42,
          stagger: reduce ? 0 : 0.045,
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility',
        });
      });
    },
    { scope: containerRef, dependencies: [selectedCategory], revertOnUpdate: true }
  );

  function handleCheckClick(
    e: React.MouseEvent<HTMLButtonElement>,
    lessonId: string
  ) {
    e.preventDefault();
    e.stopPropagation();
    toggleLessonRead(lessonId);
    const btn = e.currentTarget;
    gsap.fromTo(
      btn,
      { scale: 0.78 },
      { scale: 1, duration: 0.35, ease: 'back.out(2.4)', clearProps: 'transform' }
    );
  }

  return (
    <main ref={containerRef} className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-12">
      {/* Compact Editorial Masthead */}
      <section className="border-b border-border pb-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-2.5 inline-flex items-center gap-2 font-mono text-xs text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>ENGINEERING HANDBOOK · LIVE LABS · 15-QUESTION QUIZZES</span>
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              موسوعة الفهم العميق تحت الكبوت
            </h1>
            <p className="mt-3 text-[15.5px] leading-relaxed text-ink-secondary">
              اختر المادة اللي بتذاكرها دلوقتي وادخل على شروحاتها العميقة، ومعاملها العملية الحية،
              وكويزات الاحتراف — ومعاك Check مباشر تتابع بيه كل درس خلصته.
            </p>
          </div>

          {/* Dynamic Personal Progress Panel */}
          <div className="w-full rounded-xl border border-border bg-surface p-4 lg:w-80">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-ink">تقدّمك الكلي</span>
              <span className="font-mono font-bold text-accent">{progressPercent}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-elevated">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
              <div>
                <div className="font-mono text-sm font-bold text-ink">
                  {completedCount}/{totalLessons}
                </div>
                <div className="text-[11px] text-ink-muted">دروس منجزة</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold text-ink">{totalLabs}</div>
                <div className="text-[11px] text-ink-muted">معمل عملي</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold text-ink">
                  {masteredCount}/{totalLessons}
                </div>
                <div className="text-[11px] text-ink-muted">كويز مُتقن</div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-7 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold transition-colors ${
              selectedCategory === 'all'
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
            }`}
          >
            <span>كل المواد</span>
            <span className="font-mono opacity-80">{totalLessons}</span>
          </button>

          {catalog.categories.map(({ meta, lessons }) => {
            const isActive = selectedCategory === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => setSelectedCategory(meta.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold transition-colors ${
                  isActive
                    ? 'border-border-strong bg-elevated text-ink'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
                }`}
              >
                <CategoryIcon
                  icon={meta.icon}
                  className="h-4 w-4"
                  style={{ color: meta.accent }}
                />
                <span>{meta.name}</span>
                <span className="font-mono text-ink-muted">{lessons.length}</span>
              </button>
            );
          })}

          <div className="mr-auto hidden font-mono text-xs text-ink-muted sm:block">
            {totalQuestions} سؤال تقييمي متاح
          </div>
        </div>
      </section>

      {/* Stacked Vertical Lesson Lists per Category */}
      <div className="mt-9 space-y-12">
        {visibleCategories.map(({ meta, lessons }) => {
          const categoryDone = lessons.filter((l) => isLessonDone(l.id)).length;
          const catPercent = lessons.length ? Math.round((categoryDone / lessons.length) * 100) : 0;

          return (
            <section key={meta.id} aria-labelledby={`cat-${meta.id}`}>
              {/* Category Masthead + Subject Progress */}
              <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface"
                    style={{ color: meta.accent }}
                  >
                    <CategoryIcon icon={meta.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 id={`cat-${meta.id}`} className="text-2xl font-extrabold text-ink">
                        {meta.name}
                      </h2>
                      <span
                        className="rounded-md px-2.5 py-0.5 font-mono text-xs font-semibold"
                        style={{
                          backgroundColor: meta.accentSoft,
                          color: meta.accent,
                        }}
                      >
                        {lessons.length} {lessons.length === 1 ? 'درس' : 'دروس'}
                      </span>
                    </div>
                    <p className="mt-1 max-w-2xl text-sm text-ink-secondary">{meta.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-28 overflow-hidden rounded-full bg-elevated h-1.5">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${catPercent}%`, backgroundColor: meta.accent }}
                    />
                  </div>
                  <span className="font-mono text-xs font-semibold text-ink-secondary">
                    {categoryDone}/{lessons.length}
                  </span>
                </div>
              </div>

              {/* Vertical Clear Stacked Lesson Rows */}
              <div className="space-y-2.5">
                {lessons.map((lesson) => {
                  const quiz = getQuizForLesson(lesson.id);
                  const result = quizResults[lesson.id];
                  const passed = result ? result.bestScore / result.total >= 0.7 : false;
                  const checked = Boolean(readLessons[lesson.id]);
                  const completed = checked || passed;
                  const labAvailable = hasLab(lesson.id);

                  return (
                    <div
                      key={lesson.id}
                      className={`lesson-row-anim group flex items-stretch gap-3 rounded-xl border transition-all ${
                        completed
                          ? 'border-success/35 bg-surface/90 hover:border-success/60'
                          : 'border-border bg-surface hover:border-border-strong hover:bg-elevated/45'
                      }`}
                    >
                      {/* Direct Interactive Completion Checkbox Column */}
                      <div className="flex items-center pr-3.5 sm:pr-4">
                        <button
                          type="button"
                          onClick={(e) => handleCheckClick(e, lesson.id)}
                          aria-pressed={checked}
                          aria-label={
                            checked
                              ? `إلغاء تحديد ${lesson.title} كمكتمل`
                              : `تحديد ${lesson.title} كمكتمل`
                          }
                          title={checked ? 'تم الإنجاز (اضغط للإلغاء)' : 'علّم إنك خلصت الدرس'}
                          className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 transition-all ${
                            completed
                              ? 'border-success bg-success text-bg shadow-sm'
                              : 'border-border-strong bg-bg text-transparent hover:border-accent'
                          }`}
                        >
                          <Check className="h-4 w-4 stroke-[3]" />
                        </button>
                      </div>

                      {/* Clickable Lesson Main Body */}
                      <Link
                        to={`/lesson/${lesson.categoryId}/${lesson.slug}`}
                        className="flex min-w-0 flex-1 flex-col justify-between gap-3 py-4 pl-4 sm:flex-row sm:items-center sm:pl-5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span
                              className="rounded-md px-2 py-0.5 font-mono text-xs font-bold"
                              style={{
                                backgroundColor: meta.accentSoft,
                                color: meta.accent,
                              }}
                            >
                              {lesson.number}
                            </span>

                            <h3
                              className={`text-base font-bold leading-snug transition-colors sm:text-lg ${
                                completed
                                  ? 'text-ink-secondary line-through decoration-success/50 group-hover:text-ink'
                                  : 'text-ink group-hover:text-accent'
                              }`}
                            >
                              {lesson.title}
                            </h3>

                            {completed && (
                              <span className="rounded-full border border-success/35 bg-success/12 px-2 py-0.5 text-[11px] font-semibold text-success">
                                مكتمل
                              </span>
                            )}
                          </div>

                          <p className="mt-1.5 line-clamp-1 text-sm text-ink-secondary">
                            {lesson.excerpt}
                          </p>
                        </div>

                        {/* Right Metadata & CTA */}
                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:gap-2.5">
                          <span className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-[11px] text-ink-muted">
                            <Clock className="h-3 w-3" />
                            {lesson.readingMinutes} د
                          </span>

                          {labAvailable && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-bg px-2.5 py-1 text-[11px] font-medium text-ink-secondary">
                              <FlaskConical className="h-3.5 w-3.5 text-accent" />
                              معمل حي
                            </span>
                          )}

                          {quiz && (
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                                result
                                  ? passed
                                    ? 'border-success/40 bg-success/12 text-success'
                                    : 'border-accent/40 bg-accent/12 text-accent'
                                  : 'border-border bg-bg text-ink-secondary'
                              }`}
                            >
                              {result ? (
                                <>
                                  <Award className="h-3.5 w-3.5" />
                                  {result.bestScore}/{result.total}
                                </>
                              ) : (
                                <>
                                  <ShieldAlert className="h-3.5 w-3.5 text-accent" />
                                  {quiz.length} سؤال
                                </>
                              )}
                            </span>
                          )}

                          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-bg text-ink-muted transition-all group-hover:-translate-x-0.5 group-hover:border-accent/50 group-hover:text-accent">
                            <ArrowLeft className="h-4 w-4" />
                          </span>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Extensibility Guide */}
      <section className="mt-14 rounded-xl border border-dashed border-border-strong bg-surface/60 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <FolderPlus className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div className="space-y-1.5 text-sm">
            <h3 className="font-bold text-ink">
              قابلية التوسع التلقائي: أضف أي تصنيف أو درس جديد بسهولة
            </h3>
            <p className="leading-relaxed text-ink-secondary">
              أضف أي مجلد مادة جديد (مثل{' '}
              <code className="rounded border border-border bg-elevated px-1.5 py-0.5 text-xs text-accent">
                typescript/01-generics.md
              </code>
              ) أو درس جديد في أي مادة موجودة، وهيظهر تلقائياً في القائمة والبحث ووضع التركيز.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
