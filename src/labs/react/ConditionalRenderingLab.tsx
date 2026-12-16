import { useEffect, useState } from 'react';

function ScoreCounter({ person, onEvent }: { person: string; onEvent?: (msg: string) => void }) {
  const [score, setScore] = useState(0);

  useEffect(() => {
    onEvent?.(`Mount: ${person}`);
    return () => onEvent?.(`Unmount: ${person}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-bg p-3">
      <div>
        <div className="text-xs text-ink-muted">اللاعب الحالي</div>
        <div className="text-sm font-bold text-ink">{person}</div>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-lg font-bold text-accent">{score}</span>
        <button
          type="button"
          onClick={() => setScore((s) => s + 1)}
          className="rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-accent-ink hover:opacity-90"
        >
          +1 نقطة
        </button>
      </div>
    </div>
  );
}

function DraftBox({ label }: { label: string }) {
  const [text, setText] = useState('');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="space-y-2 rounded-lg border border-border bg-bg p-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-ink">{label}</span>
        <span className="font-mono text-accent">عمر الـ Mount: {seconds}s</span>
      </div>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="اكتب أي مسودة هنا ثم اخفِ وأظهر..."
        className="w-full rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
      />
    </div>
  );
}

export default function ConditionalRenderingLab() {
  const [tab, setTab] = useState<'reconciliation' | 'zero-bug' | 'css-vs-unmount'>(
    'reconciliation'
  );

  // Tab 1: State preservation vs reset
  const [isPlayerA, setIsPlayerA] = useState(true);
  const [events, setEvents] = useState<string[]>([]);

  // Tab 2: Zero bug
  const [msgCount, setMsgCount] = useState(0);

  // Tab 3: Unmount vs CSS display: none
  const [isVisible, setIsVisible] = useState(true);

  function logLifecycle(entry: string) {
    setEvents((prev) => [entry, ...prev].slice(0, 6));
  }

  return (
    <div className="space-y-4">
      {/* Sub-lab Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'reconciliation', label: '1. فخ Ternary vs key vs &&' },
          { id: 'zero-bug', label: '2. فخ الرقم 0 مع &&' },
          { id: 'css-vs-unmount', label: '3. Unmount مقابل display: none' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === item.id
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'reconciliation' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated/60 p-3.5">
            <p className="text-xs leading-relaxed text-ink-secondary">
              زود نقاط <strong className="text-ink">أحمد</strong> الأول في الكروت التلاتة، وبعدين
              دوس &ldquo;بدّل اللاعب&rdquo; وشوف مين هيصفر الـ State ومين هيسرق نقاط أحمد!
            </p>
            <button
              type="button"
              onClick={() => setIsPlayerA((v) => !v)}
              className="shrink-0 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90"
            >
              بدّل اللاعب ({isPlayerA ? 'أحمد ← عمر' : 'عمر ← أحمد'})
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {/* Case A: Buggy Ternary */}
            <div className="space-y-2.5 rounded-lg border border-danger/35 bg-surface p-3.5">
              <div className="text-xs font-bold text-danger">❌ Ternary بدون key</div>
              <code className="block rounded bg-code-bg p-2 text-[11px] text-ink-secondary">
                {`isA ? <Counter person="أحمد"/> : <Counter person="عمر"/>`}
              </code>
              {isPlayerA ? <ScoreCounter person="أحمد" /> : <ScoreCounter person="عمر" />}
              <div className="font-mono text-[10.5px] text-ink-muted" dir="ltr">
                Fiber Slot 0: Counter → Counter (Reused!)
              </div>
            </div>

            {/* Case B: Ternary with key */}
            <div className="space-y-2.5 rounded-lg border border-success/35 bg-surface p-3.5">
              <div className="text-xs font-bold text-success">✅ Ternary مع key مختلف</div>
              <code className="block rounded bg-code-bg p-2 text-[11px] text-ink-secondary">
                {`isA ? <Counter key="a"/> : <Counter key="b"/>`}
              </code>
              {isPlayerA ? (
                <ScoreCounter key="ahmed" person="أحمد" onEvent={logLifecycle} />
              ) : (
                <ScoreCounter key="omar" person="عمر" onEvent={logLifecycle} />
              )}
              <div className="font-mono text-[10.5px] text-ink-muted" dir="ltr">
                Key changed → Unmount &amp; Remount!
              </div>
            </div>

            {/* Case C: Two && slots */}
            <div className="space-y-2.5 rounded-lg border border-sky-500/35 bg-surface p-3.5">
              <div className="text-xs font-bold text-sky-400">✅ اتنين && (تغيير الـ Slot)</div>
              <code className="block rounded bg-code-bg p-2 text-[11px] text-ink-secondary">
                {`{isA && <Counter/>}\n{!isA && <Counter/>}`}
              </code>
              <div>
                {isPlayerA && <ScoreCounter person="أحمد" />}
                {!isPlayerA && <ScoreCounter person="عمر" />}
              </div>
              <div className="font-mono text-[10.5px] text-ink-muted" dir="ltr">
                {isPlayerA ? '[Counter, false]' : '[false, Counter]'}
              </div>
            </div>
          </div>

          {events.length > 0 && (
            <div className="rounded-lg border border-border bg-code-bg p-3 font-mono text-[11px] text-ink-secondary" dir="ltr">
              <div className="mb-1 text-ink-muted">Lifecycle Log (Case ✅ with key):</div>
              {events.map((ev, i) => (
                <div key={i}>{ev}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'zero-bug' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated/60 p-3.5">
            <div className="text-xs text-ink-secondary">
              عدّل عدد الرسائل وخليه <strong className="font-mono text-ink">0</strong> وشوف
              الفرق الحي في الـ DOM:
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMsgCount((c) => Math.max(0, c - 1))}
                className="rounded border border-border bg-bg px-3 py-1 font-mono text-xs text-ink hover:bg-elevated"
              >
                -
              </button>
              <span className="min-w-16 text-center font-mono text-sm font-bold text-accent">
                length = {msgCount}
              </span>
              <button
                type="button"
                onClick={() => setMsgCount((c) => c + 1)}
                className="rounded border border-border bg-bg px-3 py-1 font-mono text-xs text-ink hover:bg-elevated"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-danger/40 bg-bg p-4">
              <div className="mb-2 text-xs font-bold text-danger">
                ❌ الخطر: <code>{`{messages.length && <Badge />}`}</code>
              </div>
              <div className="flex min-h-14 items-center justify-center rounded-md border border-dashed border-border-strong bg-surface p-3 font-mono text-base font-bold text-danger">
                {msgCount && (
                  <span className="rounded bg-accent/15 px-3 py-1 text-xs text-accent">
                    لديك {msgCount} رسائل جديدة
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {msgCount === 0
                  ? 'انظر فوق! رقم 0 اترسم فعلياً في الـ DOM لأن && رجعت أول Falsy operand.'
                  : 'جرّب تنزّل العداد لـ 0 عشان تشوف الفخ!'}
              </p>
            </div>

            <div className="rounded-lg border border-success/40 bg-bg p-4">
              <div className="mb-2 text-xs font-bold text-success">
                ✅ الصح: <code>{`{messages.length > 0 && <Badge />}`}</code>
              </div>
              <div className="flex min-h-14 items-center justify-center rounded-md border border-dashed border-border-strong bg-surface p-3 text-xs text-ink-muted">
                {msgCount > 0 ? (
                  <span className="rounded bg-success/15 px-3 py-1 font-mono text-xs font-bold text-success">
                    لديك {msgCount} رسائل جديدة
                  </span>
                ) : (
                  <span className="italic opacity-60">(لا شيء يُرسم — React تتجاهل false)</span>
                )}
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                الطرف الشمال Boolean صريح، فـ React بتتجاهل <code>false</code> بنظافة تامة.
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === 'css-vs-unmount' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated/60 p-3.5">
            <p className="text-xs text-ink-secondary">
              اكتب كلام في المربعين واستنى ثانيتين، بعدين اخفيهم وأظهرهم تاني:
            </p>
            <button
              type="button"
              onClick={() => setIsVisible((v) => !v)}
              className="rounded-lg bg-accent px-4 py-2 text-xs font-bold text-accent-ink"
            >
              {isVisible ? 'إخفاء المكونين' : 'إظهار المكونين'}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 rounded-lg border border-border bg-surface p-3.5">
              <div className="text-xs font-bold text-ink">
                Conditional Rendering (<code>isVisible && ...</code>)
              </div>
              {isVisible ? (
                <DraftBox label="يتمسح الـ State والـ Timer عند الإخفاء" />
              ) : (
                <div className="rounded-lg border border-dashed border-border p-4 text-center font-mono text-xs text-ink-muted">
                  Unmounted — الـ Fiber Node اتمسح والـ cleanup اشتغل
                </div>
              )}
            </div>

            <div className="space-y-2 rounded-lg border border-border bg-surface p-3.5">
              <div className="text-xs font-bold text-ink">
                CSS Hiding (<code>display: none</code>)
              </div>
              <div style={{ display: isVisible ? 'block' : 'none' }}>
                <DraftBox label="بيحافظ على النص والـ Timer شغال في الخلفية" />
              </div>
              {!isVisible && (
                <div className="rounded-lg border border-dashed border-border p-4 text-center font-mono text-xs text-ink-muted">
                  مخفي بـ CSS — لسه Mounted والـ setInterval لسه بيعد!
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
