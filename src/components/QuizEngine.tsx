import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { formatQuestions } from '../lib/arabic';
import { gsap, MOTION_NO_PREF_QUERY, safeScrollAndFocus, useGSAP } from '../lib/motion';
import { useAppState } from '../lib/storage';
import type { Lesson, QuizQuestion } from '../types/content';
import { CodeBlock } from './CodeBlock';
import { ProgressBar } from './ProgressBar';

interface QuizEngineProps {
  lessonId: string;
  lessonTitle: string;
  questions: QuizQuestion[];
  nextLesson?: Lesson;
  subjectId?: string;
  subjectName?: string;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Isolates inline JSX tags, hex/CSS prefixes (#child, .glb, 0xffd700, !flag),
 * and code identifiers cleanly as LTR inside Arabic RTL copy.
 */
function BidiText({ text }: { text: string }) {
  const tokenRegex =
    /(<\/?[A-Za-z][A-Za-z0-9]*(?:\s+[^<>]*)?\/?>|0x[0-9a-fA-F]+|[#.!][A-Za-z_][A-Za-z0-9_.-]*|[A-Za-z_][A-Za-z0-9_$.]*(?:\([^)]*\))?(?:\s*[=<>!+\-*/]+\s*[A-Za-z0-9_."'\-[\]{}]+)?)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (i % 2 === 0) {
          return <span key={i}>{part}</span>;
        }
        const isCodeLike =
          part.startsWith('<') ||
          part.startsWith('#') ||
          part.startsWith('.') ||
          part.startsWith('!') ||
          part.startsWith('0x') ||
          part.includes('(') ||
          part.includes('.') ||
          part.includes('=') ||
          part.includes('=>') ||
          part.includes('_');
        if (isCodeLike) {
          return (
            <bdi
              key={i}
              dir="ltr"
              className="mx-0.5 inline rounded bg-elevated px-1 py-0.5 font-mono text-[0.88em] text-ink [overflow-wrap:anywhere]"
            >
              {part}
            </bdi>
          );
        }
        return (
          <bdi key={i} dir="ltr" className="inline">
            {part}
          </bdi>
        );
      })}
    </>
  );
}

type PendingAction = { type: 'reset' } | { type: 'switch-mode'; target: 'practice' | 'exam' };

export function QuizEngine({
  lessonId,
  lessonTitle,
  questions,
  nextLesson,
  subjectId,
  subjectName,
}: QuizEngineProps) {
  const { quizResults, recordQuizResult } = useAppState();
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [navDirection, setNavDirection] = useState<1 | -1>(1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [justAutoCompleted, setJustAutoCompleted] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const questionBodyRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_NO_PREF_QUERY, () => {
        gsap.from('.quiz-q-stage', {
          x: navDirection > 0 ? -12 : 12,
          duration: 0.24,
          ease: 'power2.out',
          clearProps: 'transform',
        });
      });
    },
    { scope: questionBodyRef, dependencies: [currentIndex, lessonId], revertOnUpdate: true }
  );

  useEffect(() => {
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted(false);
    setJustAutoCompleted(false);
    setPendingAction(null);
  }, [lessonId]);

  const savedResult = quizResults[lessonId];
  const question = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const selectedForCurrent = question ? answers[question.id] : undefined;

  const isCurrentRevealed =
    mode === 'practice' ? selectedForCurrent !== undefined : submitted;

  const allDone =
    (mode === 'practice' && answeredCount === questions.length) || submitted;

  const totalScore = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const percent = questions.length ? Math.round((totalScore / questions.length) * 100) : 0;

  const wrongIndices = allDone
    ? questions
        .map((q, idx) => (answers[q.id] !== q.correctIndex ? idx : -1))
        .filter((idx) => idx !== -1)
    : [];

  const firstUnansweredIndex = questions.findIndex((q) => answers[q.id] === undefined);

  function goToIndex(nextIdx: number) {
    if (nextIdx === currentIndex) return;
    setNavDirection(nextIdx > currentIndex ? 1 : -1);
    setCurrentIndex(nextIdx);
  }

  function finishQuiz(finalAnswers: Record<string, number>) {
    const score = questions.reduce(
      (acc, q) => acc + (finalAnswers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const passed = recordQuizResult(lessonId, score, questions.length);
    setJustAutoCompleted(passed);
    requestAnimationFrame(() => safeScrollAndFocus(summaryRef.current));
  }

  function handleSelectOption(optionIdx: number) {
    if (!question) return;
    if (submitted) return;
    if (mode === 'practice' && answers[question.id] !== undefined) return;

    const nextAnswers = { ...answers, [question.id]: optionIdx };
    setAnswers(nextAnswers);
    setPendingAction(null);

    if (mode === 'practice' && Object.keys(nextAnswers).length === questions.length) {
      finishQuiz(nextAnswers);
    }
  }

  function handleSubmitExam() {
    setSubmitted(true);
    finishQuiz(answers);
  }

  function applyReset(nextMode?: 'practice' | 'exam') {
    if (nextMode) setMode(nextMode);
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
    setJustAutoCompleted(false);
    setPendingAction(null);
  }

  function requestReset() {
    if (answeredCount > 0 && !allDone) {
      setPendingAction({ type: 'reset' });
      return;
    }
    applyReset();
  }

  function requestSwitchMode(nextMode: 'practice' | 'exam') {
    if (nextMode === mode) return;
    if (answeredCount > 0 && !allDone) {
      setPendingAction({ type: 'switch-mode', target: nextMode });
      return;
    }
    applyReset(nextMode);
  }

  function jumpToNextWrong() {
    if (wrongIndices.length === 0) return;
    const afterCurrent = wrongIndices.find((idx) => idx > currentIndex);
    goToIndex(afterCurrent ?? wrongIndices[0]);
  }

  if (!question) return null;

  return (
    <section
      id="lesson-quiz"
      tabIndex={-1}
      className="ui-surface scroll-mt-24 overflow-hidden"
    >
      {/* Clean Assessment Sheet Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-accent" aria-hidden="true" />
            <h2 className="text-lg font-bold text-ink">اختبار الفهم — {lessonTitle}</h2>
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            {formatQuestions(questions.length)} من تفاصيل الشرح وأخطاء التطبيق الحقيقية (النجاح من
            70%).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedResult && (
            <div className="inline-flex min-h-10 items-center gap-1.5 rounded-[var(--radius-control)] border border-border bg-bg px-3 font-mono text-xs text-ink-secondary">
              <Trophy className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>أفضل نتيجة:</span>
              <bdi dir="ltr">
                {savedResult.bestScore}/{savedResult.total}
              </bdi>
            </div>
          )}

          <div className="ui-segmented" role="group" aria-label="وضع الاختبار">
            <button
              type="button"
              aria-pressed={mode === 'practice'}
              onClick={() => requestSwitchMode('practice')}
              className={`ui-segmented-btn ${
                mode === 'practice'
                  ? 'bg-elevated text-ink'
                  : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              تصحيح فوري
            </button>
            <button
              type="button"
              aria-pressed={mode === 'exam'}
              onClick={() => requestSwitchMode('exam')}
              className={`ui-segmented-btn ${
                mode === 'exam'
                  ? 'bg-elevated text-ink'
                  : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              وضع الاختبار
            </button>
          </div>
        </div>
      </div>

      {/* Inline Guard Confirmation before wiping in-progress answers */}
      {pendingAction && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-elevated px-5 py-3 text-xs text-ink sm:px-6"
        >
          <span className="inline-flex items-center gap-2 font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>
              {pendingAction.type === 'reset'
                ? `لديك ${answeredCount} إجابات مسجّلة. هل تريد مسحها وإعادة البدء؟`
                : `تبديل الوضع سيمسح ${answeredCount} إجابات حالية. هل تريد المتابعة؟`}
            </span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                applyReset(
                  pendingAction.type === 'switch-mode' ? pendingAction.target : undefined
                )
              }
              className="min-h-9 cursor-pointer rounded-[var(--radius-control)] bg-danger px-3 py-1 font-bold text-danger-ink"
            >
              تأكيد المسح
            </button>
            <button
              type="button"
              onClick={() => setPendingAction(null)}
              className="ui-btn min-h-9"
            >
              تراجع
            </button>
          </div>
        </div>
      )}

      {/* Question Navigator Strip with Non-Color State Indicators & >= 40px Mobile Hit Targets */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5">
          {questions.map((q, idx) => {
            const ans = answers[q.id];
            const isActive = idx === currentIndex;
            const revealed = mode === 'practice' ? ans !== undefined : submitted;
            const isCorrect = revealed && ans === q.correctIndex;
            const isWrong = revealed && ans !== undefined && ans !== q.correctIndex;

            let pillClass = 'border-border bg-bg text-ink-muted hover:border-border-strong';
            let statusWord = 'غير مُجاب';
            let statusMark = '';

            if (isCorrect) {
              pillClass = 'border-success/55 bg-success/12 text-success';
              statusWord = 'إجابة صحيحة';
              statusMark = '✓';
            } else if (isWrong) {
              pillClass = 'border-danger/55 bg-danger/12 text-danger';
              statusWord = 'إجابة خاطئة';
              statusMark = '✗';
            } else if (ans !== undefined) {
              pillClass = 'border-accent/55 bg-accent/12 text-accent';
              statusWord = 'مُجاب';
              statusMark = '•';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => goToIndex(idx)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`سؤال ${idx + 1} — ${statusWord}`}
                className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-[var(--radius-control)] border font-mono text-xs font-semibold transition-colors sm:h-8 sm:w-8 ${pillClass} ${
                  isActive ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : ''
                }`}
              >
                <span>{idx + 1}</span>
                {statusMark && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-1 -end-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-surface text-[9px] font-bold leading-none"
                  >
                    {statusMark}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs text-ink-muted">
          <bdi dir="ltr">
            {answeredCount}/{questions.length}
          </bdi>{' '}
          مُجاب
        </span>
      </div>

      {/* Active Question Stage */}
      <div ref={questionBodyRef} className="p-5 sm:p-6">
        <div className="quiz-q-stage">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-semibold text-ink-muted">
              السؤال {currentIndex + 1} من {questions.length}
            </span>
            <span className="rounded-[var(--radius-control)] border border-border-strong bg-elevated px-2.5 py-0.5 text-xs font-semibold text-ink-secondary">
              {question.difficulty}
            </span>
          </div>

          <p className="text-base font-bold leading-relaxed text-ink">
            <BidiText text={question.prompt} />
          </p>

          {question.code && (
            <CodeBlock code={question.code} language={question.codeLang ?? 'jsx'} compact />
          )}

          {/* Options */}
          <div className="mt-4 space-y-2.5">
            {question.options.map((opt, idx) => {
              const isSelected = selectedForCurrent === idx;
              const isCorrectOpt = idx === question.correctIndex;

              let borderBg =
                'border-border bg-bg hover:border-border-strong hover:bg-elevated/60';
              if (isCurrentRevealed) {
                if (isCorrectOpt) {
                  borderBg = 'border-success/60 bg-success/10';
                } else if (isSelected && !isCorrectOpt) {
                  borderBg = 'border-danger/60 bg-danger/10';
                } else {
                  borderBg = 'border-border bg-bg/50 opacity-70';
                }
              } else if (isSelected) {
                borderBg = 'border-accent bg-accent/10';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  disabled={isCurrentRevealed}
                  className={`flex min-h-12 w-full items-start gap-3 rounded-[var(--radius-control)] border px-3.5 py-3 text-start transition-colors ${borderBg} ${
                    isCurrentRevealed ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-bold ${
                      isCurrentRevealed && isCorrectOpt
                        ? 'border-success bg-success text-success-ink'
                        : isCurrentRevealed && isSelected && !isCorrectOpt
                        ? 'border-danger bg-danger text-danger-ink'
                        : isSelected
                        ? 'border-accent bg-accent text-accent-ink'
                        : 'border-control-border bg-surface text-ink-secondary'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-relaxed text-ink [overflow-wrap:anywhere]">
                    <BidiText text={opt} />
                  </span>
                  {isCurrentRevealed && isCorrectOpt && (
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-success"
                      aria-hidden="true"
                    />
                  )}
                  {isCurrentRevealed && isSelected && !isCorrectOpt && (
                    <XCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-danger"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Box */}
          {isCurrentRevealed && (
            <div
              aria-live="polite"
              className={`mt-5 rounded-[var(--radius-control)] border p-4 text-sm leading-relaxed ${
                selectedForCurrent === question.correctIndex
                  ? 'border-success/45 bg-success/8 text-ink'
                  : 'border-accent/45 bg-elevated text-ink'
              }`}
            >
              <div className="mb-1.5 font-bold text-ink">
                {selectedForCurrent === question.correctIndex
                  ? 'إجابة صحيحة — التحليل الهندسي:'
                  : 'التحليل الصحيح تحت السطح:'}
              </div>
              <p className="text-ink-secondary [overflow-wrap:anywhere]">
                <BidiText text={question.explanation} />
              </p>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goToIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="ui-btn text-ink"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
              <span>السابق</span>
            </button>
            <button
              type="button"
              onClick={() => goToIndex(Math.min(questions.length - 1, currentIndex + 1))}
              disabled={currentIndex === questions.length - 1}
              className="ui-btn text-ink"
            >
              <span>التالي</span>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {mode === 'exam' && !submitted && firstUnansweredIndex !== -1 && (
              <button
                type="button"
                onClick={() => goToIndex(firstUnansweredIndex)}
                className="ui-btn"
              >
                أول سؤال غير مُجاب ({firstUnansweredIndex + 1})
              </button>
            )}

            {mode === 'exam' && !submitted && (
              <button
                type="button"
                onClick={handleSubmitExam}
                disabled={answeredCount < questions.length}
                className="ui-btn-primary"
              >
                تصحيح الاختبار (
                <bdi dir="ltr">
                  {answeredCount}/{questions.length}
                </bdi>
                )
              </button>
            )}

            {(answeredCount > 0 || submitted) && (
              <button type="button" onClick={requestReset} className="ui-btn">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إعادة الاختبار</span>
              </button>
            )}
          </div>
        </div>

        {/* Result Summary Banner with Wrong-Answer Review & Next Lesson CTA */}
        {allDone && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            aria-live="polite"
            className="mt-5 space-y-4 rounded-[var(--radius-control)] border border-border-strong bg-elevated p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-base font-bold text-ink">
                  نتيجتك: {totalScore} من {questions.length} (<bdi dir="ltr">{percent}%</bdi>)
                </div>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {percent === 100
                    ? 'إتقان كامل لجميع تفاصيل هذا المفهوم.'
                    : percent >= 70
                    ? 'نتيجة قوية — راجع الأسئلة التي أخطأت فيها لتغطية كل الثغرات.'
                    : 'أعد تجربة المعمل العملي وراجع الشرح في الأسئلة التي أخطأت فيها ثم أعد المحاولة.'}
                </p>
                {justAutoCompleted && (
                  <p className="mt-1.5 text-xs font-semibold text-success">
                    تم تسجيل هذا الدرس كمكتمل تلقائياً لاجتيازك نسبة 70%.
                  </p>
                )}
              </div>

              <div className="w-36">
                <ProgressBar
                  percent={percent}
                  label="نتيجة الاختبار"
                  color={percent >= 70 ? 'var(--token-success)' : 'var(--token-accent)'}
                  trackClassName="bg-bg"
                  heightClassName="h-2.5"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
              {wrongIndices.length > 0 && (
                <button
                  type="button"
                  onClick={jumpToNextWrong}
                  className="ui-btn text-ink"
                >
                  <span>راجع الأخطاء ({wrongIndices.length})</span>
                </button>
              )}

              {nextLesson ? (
                <Link
                  to={`/lesson/${nextLesson.categoryId}/${nextLesson.slug}`}
                  className="ui-btn-primary"
                >
                  <span>الدرس التالي: {nextLesson.title}</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : subjectId ? (
                <Link to={`/subject/${subjectId}`} className="ui-btn-primary">
                  <span>العودة إلى صفحة {subjectName}</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
