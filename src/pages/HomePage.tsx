import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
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

export function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { readLessons, quizResults } = useAppState();

  const totalLessons = catalog.allLessons.length;
  const totalLabs = catalog.allLessons.filter((l) => hasLab(l.id)).length;
  const totalQuestions = catalog.allLessons.reduce(
    (sum, l) => sum + (getQuizForLesson(l.id)?.length ?? 0),
    0
  );

  const masteredCount = catalog.allLessons.filter((l) => {
    const q = quizResults[l.id];
    return q ? q.bestScore / q.total >= 0.7 : false;
  }).length;

  const readCount = catalog.allLessons.filter((l) => Boolean(readLessons[l.id])).length;
  const progressPercent = totalLessons ? Math.round((readCount / totalLessons) * 100) : 0;

  const visibleCategories =
    selectedCategory === 'all'
      ? catalog.categories
      : catalog.categories.filter((c) => c.meta.id === selectedCategory);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      {/* Compact Editorial Masthead */}
      <section className="border-b border-border pb-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 font-mono text-xs text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              <span>DEEP TECHNICAL HANDBOOK · INTERACTIVE LABS · SENIOR QUIZZES</span>
            </div>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
              موسوعة الفهم العميق تحت الكبوت
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              شروحات هندسية بدون اختصار ولا تسطيح في React و JavaScript و Three.js — كل مفهوم
              معاه معمل عملي تفاعلي تشوف فيه الفخ بعينك، واختبار قوي يثبّت الفهم الحقيقي.
            </p>
          </div>

          {/* Real Dynamic Progress Panel */}
          <div className="w-full rounded-xl border border-border bg-surface p-4 lg:w-80">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-ink">تقدّمك الشخصي</span>
              <span className="font-mono text-accent">{progressPercent}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-elevated">
              <div
                className="h-full rounded-full bg-accent transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-border pt-3 text-center">
              <div>
                <div className="font-mono text-sm font-bold text-ink">
                  {readCount}/{totalLessons}
                </div>
                <div className="text-[11px] text-ink-muted">دروس مقروءة</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold text-ink">{totalLabs}</div>
                <div className="text-[11px] text-ink-muted">معمل عملي</div>
              </div>
              <div>
                <div className="font-mono text-sm font-bold text-ink">
                  {masteredCount}/{totalLessons}
                </div>
                <div className="text-[11px] text-ink-muted">اختبار مُتقن</div>
              </div>
            </div>
          </div>
        </div>

        {/* Category Filter Tabs (Auto-generated from discovered folders) */}
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
              selectedCategory === 'all'
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
            }`}
          >
            <span>الكل</span>
            <span className="font-mono opacity-80">{totalLessons}</span>
          </button>

          {catalog.categories.map(({ meta, lessons }) => {
            const isActive = selectedCategory === meta.id;
            return (
              <button
                key={meta.id}
                type="button"
                onClick={() => setSelectedCategory(meta.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-border-strong bg-elevated text-ink'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink'
                }`}
              >
                <CategoryIcon
                  icon={meta.icon}
                  className="h-3.5 w-3.5"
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

      {/* Curriculum Sections per Category */}
      <div className="mt-10 space-y-12">
        {visibleCategories.map(({ meta, lessons }) => {
          const categoryDone = lessons.filter((l) => {
            const q = quizResults[l.id];
            return readLessons[l.id] || (q ? q.bestScore / q.total >= 0.7 : false);
          }).length;

          return (
            <section key={meta.id} aria-labelledby={`cat-${meta.id}`}>
              {/* Category Header */}
              <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div
                    className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface"
                    style={{ color: meta.accent }}
                  >
                    <CategoryIcon icon={meta.icon} className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 id={`cat-${meta.id}`} className="text-xl font-bold text-ink">
                        {meta.name}
                      </h2>
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[11px] font-medium"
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

                <div className="font-mono text-xs text-ink-muted">
                  مكتمل {categoryDone} / {lessons.length}
                </div>
              </div>

              {/* Lessons Grid */}
              <div className="grid gap-4 md:grid-cols-2">
                {lessons.map((lesson) => {
                  const quiz = getQuizForLesson(lesson.id);
                  const result = quizResults[lesson.id];
                  const passed = result ? result.bestScore / result.total >= 0.7 : false;
                  const isRead = Boolean(readLessons[lesson.id]);
                  const labAvailable = hasLab(lesson.id);

                  return (
                    <Link
                      key={lesson.id}
                      to={`/lesson/${lesson.categoryId}/${lesson.slug}`}
                      className="group relative flex flex-col justify-between rounded-xl border border-border bg-surface p-5 transition-all hover:border-border-strong hover:bg-elevated/55"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="font-mono text-xs font-bold"
                              style={{ color: meta.accent }}
                            >
                              {lesson.number}
                            </span>
                            <span className="text-ink-muted/40">/</span>
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted">
                              <Clock className="h-3 w-3" />
                              {lesson.readingMinutes} د
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {result ? (
                              <span
                                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${
                                  passed
                                    ? 'border-success/40 bg-success/10 text-success'
                                    : 'border-accent/40 bg-accent/10 text-accent'
                                }`}
                              >
                                <Award className="h-3 w-3" />
                                {result.bestScore}/{result.total}
                              </span>
                            ) : isRead ? (
                              <span className="inline-flex items-center gap-1 rounded-md border border-success/35 bg-success/10 px-2 py-0.5 text-[11px] text-success">
                                <CheckCircle2 className="h-3 w-3" />
                                مقروء
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <h3 className="mt-2.5 text-lg font-bold text-ink transition-colors group-hover:text-accent">
                          {lesson.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                          {lesson.excerpt}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                          <span className="inline-flex items-center gap-1">
                            <BookOpen className="h-3 w-3" />
                            شرح عميق
                          </span>
                          {labAvailable && (
                            <span className="inline-flex items-center gap-1 text-ink-secondary">
                              <FlaskConical className="h-3 w-3 text-accent" />
                              معمل حي
                            </span>
                          )}
                          {quiz && (
                            <span className="inline-flex items-center gap-1 text-ink-secondary">
                              <ShieldAlert className="h-3 w-3 text-accent" />
                              {quiz.length} أسئلة
                            </span>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted transition-all group-hover:-translate-x-0.5 group-hover:text-accent">
                          ابدأ الدرس
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Extensibility Guide Note */}
      <section className="mt-16 rounded-xl border border-dashed border-border-strong bg-surface/60 p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <FolderPlus className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
          <div className="space-y-1.5 text-sm">
            <h3 className="font-bold text-ink">
              قابلية التوسع التلقائي: أضف أي تصنيف أو درس جديد في ثوانٍ
            </h3>
            <p className="leading-relaxed text-ink-secondary">
              الموقع يقرأ مجلدات الدروس تلقائياً وقت البناء — بمجرد إنشاء أي مجلد جديد (مثل{' '}
              <code className="rounded border border-border bg-elevated px-1.5 py-0.5 text-xs text-accent">
                typescript/01-generics.md
              </code>{' '}
              أو{' '}
              <code className="rounded border border-border bg-elevated px-1.5 py-0.5 text-xs text-accent">
                react/05-use-effect.md
              </code>
              ) وعمل Push، يظهر التصنيف والدرس تلقائياً في الموقع والبحث وفهرس التنقل، وتقدر تضيف له
              كويز في{' '}
              <code className="rounded border border-border bg-elevated px-1.5 py-0.5 text-xs text-accent">
                src/data/quizzes/
              </code>{' '}
              ومعمل عملي في{' '}
              <code className="rounded border border-border bg-elevated px-1.5 py-0.5 text-xs text-accent">
                src/labs/
              </code>
              .
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
