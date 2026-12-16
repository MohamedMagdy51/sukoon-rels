import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, ClipboardCheck, FlaskConical } from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { ProgressBar } from '../components/ProgressBar';
import { getQuizForLesson } from '../data/quizzes';
import { hasLab } from '../labs';
import { formatLabs, formatLessons, formatQuestions, formatSubjects } from '../lib/arabic';
import { catalog } from '../lib/content';
import { gsap, MOTION_NO_PREF_QUERY, useGSAP } from '../lib/motion';
import { useAppState } from '../lib/storage';

export function HomePage() {
  const { isLessonCompleted } = useAppState();
  const pageRef = useRef<HTMLElement>(null);

  const totalLessons = catalog.allLessons.length;
  const completedTotal = catalog.allLessons.filter((l) => isLessonCompleted(l.id)).length;
  const totalQuestions = catalog.allLessons.reduce(
    (sum, l) => sum + (getQuizForLesson(l.id)?.length ?? 0),
    0
  );
  const overallPercent = totalLessons ? Math.round((completedTotal / totalLessons) * 100) : 0;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_NO_PREF_QUERY, () => {
        gsap.from('.subject-box', {
          y: 12,
          duration: 0.36,
          stagger: 0.06,
          ease: 'power2.out',
          clearProps: 'transform',
        });
      });
    },
    { scope: pageRef }
  );

  return (
    <main
      id="main-content"
      tabIndex={-1}
      ref={pageRef}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12"
    >
      {/* Editorial Masthead — Direct to Subject Boxes */}
      <header className="flex flex-col justify-between gap-6 border-b border-border pb-7 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold leading-tight text-ink sm:text-4xl">
            مسارات الفهم الهندسي العميق
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-ink-secondary">
            اختر مسار المادة التي تدرسها الآن للوصول إلى دروسها المرتبة، ومعاملها التطبيقية،
            واختباراتها المعمّقة دون تشتيت من المواد الأخرى.
          </p>
        </div>

        {/* Compact Real Progress Readout */}
        <div className="flex flex-col gap-2 sm:min-w-72">
          <div className="flex items-baseline justify-between gap-4 text-xs">
            <span className="font-semibold text-ink">
              الإنجاز الكلي: {completedTotal} من {formatLessons(totalLessons)}
            </span>
            <span className="font-mono font-bold text-accent">
              <bdi dir="ltr">{overallPercent}%</bdi>
            </span>
          </div>
          <ProgressBar percent={overallPercent} label="نسبة الإنجاز الكلي في جميع المواد" />
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>{formatSubjects(catalog.categories.length)}</span>
            <span>{formatQuestions(totalQuestions)}</span>
          </div>
        </div>
      </header>

      {/* Primary Stage: Distinct Editorial Subject Boxes */}
      <section aria-label="المواد الدراسية" className="mt-8">
        <div className="grid items-start gap-5 md:grid-cols-2">
          {catalog.categories.map(({ meta, lessons }, idx) => {
            const doneCount = lessons.filter((l) => isLessonCompleted(l.id)).length;
            const percent = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;
            const labCount = lessons.filter((l) => hasLab(l.id)).length;
            const questionCount = lessons.reduce(
              (sum, l) => sum + (getQuizForLesson(l.id)?.length ?? 0),
              0
            );

            // When count is odd (e.g. 3 subjects), give the 3rd full-width editorial rhythm on md+ so no orphan/uneven gap occurs
            const isOddTrailing =
              catalog.categories.length % 2 === 1 && idx === catalog.categories.length - 1;

            const ctaText =
              doneCount === lessons.length && lessons.length > 0
                ? `مراجعة مسار ${meta.name}`
                : `استعرض مسار ${meta.name}`;

            return (
              <Link
                key={meta.id}
                to={`/subject/${meta.id}`}
                className={`subject-box ui-surface group flex flex-col justify-between overflow-hidden border-s-4 transition-colors hover:border-border-strong ${
                  isOddTrailing ? 'md:col-span-2' : ''
                }`}
                style={{ borderInlineStartColor: meta.accent }}
              >
                <div className="p-5 sm:p-6">
                  {/* Subject Identity Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <span
                        className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] border border-border bg-bg"
                        style={{ color: meta.accent }}
                      >
                        <CategoryIcon icon={meta.icon} className="h-5 w-5" />
                      </span>
                      <div>
                        <h2 className="text-xl font-bold text-ink transition-colors group-hover:text-accent sm:text-2xl">
                          {meta.name}
                        </h2>
                        <p className="mt-0.5 text-xs font-medium text-ink-muted">{meta.subtitle}</p>
                      </div>
                    </div>

                    <span
                      className="shrink-0 rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-semibold"
                      style={{ backgroundColor: meta.accentSoft, color: meta.accent }}
                    >
                      {formatLessons(lessons.length)}
                    </span>
                  </div>

                  {/* Scope Summary */}
                  <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                    {meta.description}
                  </p>

                  {/* Concrete Inside-Subject Curriculum Preview */}
                  <div className="mt-5 border-t border-border pt-4">
                    <ul
                      className={
                        isOddTrailing
                          ? 'grid gap-x-8 gap-y-2 sm:grid-cols-2'
                          : 'space-y-2'
                      }
                    >
                      {lessons.slice(0, 5).map((lesson) => {
                        const done = isLessonCompleted(lesson.id);
                        return (
                          <li
                            key={lesson.id}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span
                                className="font-mono text-[11px] font-bold"
                                style={{ color: meta.accent }}
                              >
                                {lesson.number}
                              </span>
                              <span
                                className={`truncate ${
                                  done
                                    ? 'text-ink-muted line-through decoration-success/60'
                                    : 'text-ink'
                                }`}
                              >
                                {lesson.title}
                              </span>
                            </span>
                            {done && (
                              <Check
                                className="h-3.5 w-3.5 shrink-0 text-success"
                                aria-label="مكتمل"
                              />
                            )}
                          </li>
                        );
                      })}
                      {lessons.length > 5 && (
                        <li className="text-xs text-ink-muted">
                          + {formatLessons(lessons.length - 5)} إضافية بالداخل
                        </li>
                      )}
                    </ul>
                  </div>
                </div>

                {/* Single Progress Strip + Concrete Footer */}
                <div className="border-t border-border bg-elevated/40 px-5 py-4 sm:px-6">
                  <div className="mb-3 flex items-center gap-3">
                    <ProgressBar
                      percent={percent}
                      label={`تقدمك في ${meta.name}`}
                      color={meta.accent}
                      trackClassName="bg-bg"
                    />
                    <span className="shrink-0 font-mono text-xs text-ink-secondary">
                      <bdi dir="ltr">
                        {doneCount}/{lessons.length}
                      </bdi>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-3.5 text-ink-muted">
                      {labCount > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                          <FlaskConical className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          <span>{formatLabs(labCount)}</span>
                        </span>
                      )}
                      {questionCount > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                          <ClipboardCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          <span>{formatQuestions(questionCount)}</span>
                        </span>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-1.5 font-bold text-ink transition-colors group-hover:text-accent">
                      <span>{ctaText}</span>
                      <ArrowLeft
                        className="h-4 w-4 transition-transform group-hover:-translate-x-1"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
