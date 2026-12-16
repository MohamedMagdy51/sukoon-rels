import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../lib/storage';
import type { QuizDifficulty, QuizQuestion } from '../types/content';
import { CodeBlock } from './CodeBlock';

interface QuizEngineProps {
  lessonId: string;
  lessonTitle: string;
  questions: QuizQuestion[];
}

const DIFFICULTY_STYLES: Record<QuizDifficulty, string> = {
  'فخ شائع': 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  'تحت الكبوت': 'border-sky-500/30 bg-sky-500/10 text-sky-400',
  'تتبع كود': 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  معماري: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
};

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Isolates inline JSX tags, code expressions, and technical identifiers as LTR
 * inside Arabic RTL quiz prompts, options, and explanations so angle brackets
 * and punctuation never flip visually.
 */
function BidiText({ text }: { text: string }) {
  const tokenRegex =
    /(<\/?[A-Za-z][A-Za-z0-9]*(?:\s+[^<>]*)?\/?>|[A-Za-z_][A-Za-z0-9_$.]*(?:\([^)]*\))?(?:\s*[=<>!+\-*\/]+\s*[A-Za-z0-9_."'\-[\]{}]+)?)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        // Odd indices are captured code/English tokens; even indices are surrounding Arabic prose
        if (i % 2 === 0) {
          return <span key={i}>{part}</span>;
        }
        const isCodeLike =
          part.startsWith('<') ||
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
              className="mx-0.5 inline rounded bg-elevated/90 px-1 py-0.5 font-mono text-[0.88em] text-ink"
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

gsap.registerPlugin(useGSAP);

export function QuizEngine({ lessonId, lessonTitle, questions }: QuizEngineProps) {
  const { quizResults, recordQuizResult } = useAppState();
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const questionBodyRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ reduceMotion: '(prefers-reduced-motion: reduce)' }, (context) => {
        const reduce = context.conditions?.reduceMotion ?? false;
        gsap.from('.quiz-q-stage', {
          y: reduce ? 0 : 10,
          autoAlpha: 0,
          duration: reduce ? 0 : 0.28,
          ease: 'power2.out',
          clearProps: 'transform,opacity,visibility',
        });
      });
    },
    { scope: questionBodyRef, dependencies: [currentIndex, lessonId], revertOnUpdate: true }
  );

  // Reset quiz state whenever switching to another lesson
  useEffect(() => {
    setCurrentIndex(0);
    setAnswers({});
    setSubmitted(false);
  }, [lessonId]);

  const savedResult = quizResults[lessonId];
  const question = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const selectedForCurrent = question ? answers[question.id] : undefined;

  const isCurrentRevealed =
    mode === 'practice' ? selectedForCurrent !== undefined : submitted;

  function handleSelectOption(optionIdx: number) {
    if (!question) return;
    if (submitted) return;
    if (mode === 'practice' && answers[question.id] !== undefined) return;

    const nextAnswers = { ...answers, [question.id]: optionIdx };
    setAnswers(nextAnswers);

    // In practice mode, automatically persist score once all questions are answered
    if (mode === 'practice' && Object.keys(nextAnswers).length === questions.length) {
      const score = questions.reduce(
        (acc, q) => acc + (nextAnswers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      recordQuizResult(lessonId, score, questions.length);
    }
  }

  function handleSubmitExam() {
    const score = questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    setSubmitted(true);
    recordQuizResult(lessonId, score, questions.length);
  }

  function handleReset() {
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
  }

  function handleSwitchMode(nextMode: 'practice' | 'exam') {
    if (nextMode === mode) return;
    setMode(nextMode);
    handleReset();
  }

  const totalScore = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );
  const allDone =
    (mode === 'practice' && answeredCount === questions.length) || submitted;
  const percent = questions.length ? Math.round((totalScore / questions.length) * 100) : 0;

  if (!question) return null;

  return (
    <section
      id="lesson-quiz"
      className="scroll-mt-24 overflow-hidden rounded-xl border border-border bg-surface"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-elevated/60 px-5 py-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4.5 w-4.5 text-accent" />
            <h2 className="text-lg font-bold text-ink">اختبار الاحتراف — {lessonTitle}</h2>
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            {questions.length} أسئلة قوية من دهاليز الشرح وفخاخ الـ Production — للتأكد من الفهم العميق مش الحفظ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedResult && (
            <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-bg px-2.5 py-1 font-mono text-xs text-ink-secondary">
              <Award className="h-3.5 w-3.5 text-accent" />
              <span>
                أفضل نتيجة: {savedResult.bestScore}/{savedResult.total}
              </span>
            </div>
          )}

          <div className="inline-flex rounded-lg border border-border bg-bg p-0.5 text-xs">
            <button
              type="button"
              onClick={() => handleSwitchMode('practice')}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                mode === 'practice'
                  ? 'bg-elevated text-ink'
                  : 'text-ink-muted hover:text-ink-secondary'
              }`}
            >
              تصحيح فوري
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('exam')}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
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

      {/* Question Navigator Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5">
          {questions.map((q, idx) => {
            const ans = answers[q.id];
            const isActive = idx === currentIndex;
            const revealed = mode === 'practice' ? ans !== undefined : submitted;
            const isCorrect = revealed && ans === q.correctIndex;
            const isWrong = revealed && ans !== undefined && ans !== q.correctIndex;

            let pillClass = 'border-border bg-bg text-ink-muted hover:border-border-strong';
            if (isCorrect) {
              pillClass = 'border-success/50 bg-success/15 text-success';
            } else if (isWrong) {
              pillClass = 'border-danger/50 bg-danger/15 text-danger';
            } else if (ans !== undefined) {
              pillClass = 'border-accent/50 bg-accent/15 text-accent';
            }

            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`flex h-8 w-8 items-center justify-center rounded-md border font-mono text-xs font-semibold transition-all ${pillClass} ${
                  isActive ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : ''
                }`}
                aria-label={`سؤال ${idx + 1}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs text-ink-muted">
          {answeredCount} / {questions.length} مُجاب
        </span>
      </div>

      {/* Active Question Body */}
      <div ref={questionBodyRef} className="p-5 sm:p-6">
        <div className="quiz-q-stage">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs font-medium text-ink-muted">
            السؤال {currentIndex + 1} من {questions.length}
          </span>
          <span
            className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
              DIFFICULTY_STYLES[question.difficulty]
            }`}
          >
            {question.difficulty}
          </span>
        </div>

        <p className="text-[15.5px] font-semibold leading-relaxed text-ink">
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
              'border-border bg-bg/70 hover:border-border-strong hover:bg-elevated/60';
            if (isCurrentRevealed) {
              if (isCorrectOpt) {
                borderBg = 'border-success/60 bg-success/10';
              } else if (isSelected && !isCorrectOpt) {
                borderBg = 'border-danger/60 bg-danger/10';
              } else {
                borderBg = 'border-border bg-bg/40 opacity-65';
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
                className={`flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-right transition-all ${borderBg} ${
                  isCurrentRevealed ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border font-mono text-xs font-semibold ${
                    isCurrentRevealed && isCorrectOpt
                      ? 'border-success bg-success text-bg'
                      : isCurrentRevealed && isSelected && !isCorrectOpt
                      ? 'border-danger bg-danger text-white'
                      : isSelected
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-border-strong bg-surface text-ink-secondary'
                  }`}
                >
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="flex-1 text-sm leading-relaxed text-ink">
                  <BidiText text={opt} />
                </span>
                {isCurrentRevealed && isCorrectOpt && (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                )}
                {isCurrentRevealed && isSelected && !isCorrectOpt && (
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation Box */}
        {isCurrentRevealed && (
          <div
            className={`mt-5 rounded-lg border p-4 text-sm leading-relaxed ${
              selectedForCurrent === question.correctIndex
                ? 'border-success/35 bg-success/8 text-ink'
                : 'border-accent/40 bg-elevated text-ink'
            }`}
          >
            <div className="mb-1.5 font-semibold text-ink">
              {selectedForCurrent === question.correctIndex
                ? 'إجابة دقيقة جداً — التحليل الهندسي:'
                : 'التحليل الصحيح تحت الكبوت:'}
            </div>
            <p className="text-ink-secondary">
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
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-elevated disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
              السابق
            </button>
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
              disabled={currentIndex === questions.length - 1}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-3 py-2 text-xs font-medium text-ink transition-colors hover:bg-elevated disabled:cursor-not-allowed disabled:opacity-40"
            >
              التالي
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {mode === 'exam' && !submitted && (
              <button
                type="button"
                onClick={handleSubmitExam}
                disabled={answeredCount < questions.length}
                className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                تصحيح الاختبار ({answeredCount}/{questions.length})
              </button>
            )}
            {(answeredCount > 0 || submitted) && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-bg px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-elevated hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                إعادة الاختبار
              </button>
            )}
          </div>
        </div>

        {/* Summary Score Banner */}
        {allDone && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border-strong bg-elevated p-4">
            <div>
              <div className="text-sm font-bold text-ink">
                نتيجتك: {totalScore} من {questions.length} ({percent}%)
              </div>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {percent === 100
                  ? 'ممتاز جداً! استوعبت كل دهاليز المفهوم بمستوى Senior.'
                  : percent >= 70
                  ? 'فهم قوي جداً! راجع الأسئلة اللي غلطت فيها لتقفيل كل الثغرات.'
                  : 'المفهوم فيه كام فخ وقعوك — ارجع جرب المعمل التفاعلي وأعد الاختبار.'}
              </p>
            </div>
            <div className="h-2.5 w-36 overflow-hidden rounded-full bg-bg">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${percent}%`,
                  backgroundColor: percent >= 70 ? 'var(--token-success)' : 'var(--token-accent)',
                }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
