import { useState } from 'react';

export default function StateLab() {
  const [tab, setTab] = useState<'snapshot' | 'immutability'>('snapshot');

  // Tab 1: Snapshot vs Updater Queue
  const [count, setCount] = useState(0);
  const [queueLog, setQueueLog] = useState<string[]>([]);
  const [delayedMessage, setDelayedMessage] = useState<string | null>(null);

  // Tab 2: Immutability & Object.is bailout
  const [user, setUser] = useState({ name: 'عمر', age: 20 });
  const [mutationLog, setMutationLog] = useState<string[]>([]);

  function handleBuggyTripleAdd() {
    const snap = count;
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    setQueueLog([
      `Render Snapshot: count = ${snap}`,
      `Queue[0]: replace with ${snap} + 1 = ${snap + 1}`,
      `Queue[1]: replace with ${snap} + 1 = ${snap + 1}`,
      `Queue[2]: replace with ${snap} + 1 = ${snap + 1}`,
      `النتيجة النهائية في الـ Render الجاي: ${snap + 1} (زاد 1 بس!)`,
    ]);
  }

  function handleUpdaterTripleAdd() {
    const snap = count;
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
    setQueueLog([
      `Render Snapshot: count = ${snap}`,
      `Queue[0]: (prev = ${snap}) => ${snap + 1}`,
      `Queue[1]: (prev = ${snap + 1}) => ${snap + 2}`,
      `Queue[2]: (prev = ${snap + 2}) => ${snap + 3}`,
      `النتيجة النهائية في الـ Render الجاي: ${snap + 3} (زاد 3!)`,
    ]);
  }

  function handleDelayedClosure() {
    const capturedSnapshot = count;
    setCount(count + 5);
    setDelayedMessage('تم استدعاء setCount(count + 5) — استنى 2.5 ثانية للـ setTimeout...');
    window.setTimeout(() => {
      setDelayedMessage(
        `الـ setTimeout اشتغل! القيمة المحبوسة في Closure كانت: ${capturedSnapshot} (مع إن الشاشة اتحدثت!)`
      );
    }, 2500);
  }

  function handleDirectMutation() {
    // Intentional direct mutation to demonstrate React Object.is bailout
    user.age = user.age + 1;
    setUser(user);
    setMutationLog((prev) => [
      `❌ Mutation: user.age أصبحت ${user.age} في الذاكرة، لكن Object.is(oldUser, newUser) === true → React عملت Bailout ولم ترسم الشاشة!`,
      ...prev.slice(0, 4),
    ]);
  }

  function handleImmutableUpdate() {
    setUser((prev) => {
      const next = { ...prev, age: prev.age + 1 };
      setMutationLog((logs) => [
        `✅ Immutable: تم إنشاء Reference جديد (age: ${next.age}) → Object.is === false → Re-render فوري!`,
        ...logs.slice(0, 4),
      ]);
      return next;
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('snapshot')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            tab === 'snapshot'
              ? 'border-accent bg-accent text-accent-ink'
              : 'border-border bg-bg text-ink-secondary'
          }`}
        >
          1. Snapshot vs Updater Queue
        </button>
        <button
          type="button"
          onClick={() => setTab('immutability')}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
            tab === 'immutability'
              ? 'border-accent bg-accent text-accent-ink'
              : 'border-border bg-bg text-ink-secondary'
          }`}
        >
          2. فخ الـ Immutability و Object.is
        </button>
      </div>

      {tab === 'snapshot' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-bg p-5">
            <div>
              <div className="text-xs text-ink-muted">القيمة المعروضة حالياً (Current Snapshot)</div>
              <div className="mt-1 font-mono text-4xl font-bold text-accent">{count}</div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleBuggyTripleAdd}
                className="rounded-lg border border-danger/45 bg-danger/12 px-3.5 py-2 text-xs font-semibold text-danger hover:bg-danger/20"
              >
                ❌ 3× setCount(count + 1)
              </button>
              <button
                type="button"
                onClick={handleUpdaterTripleAdd}
                className="rounded-lg border border-success/45 bg-success/12 px-3.5 py-2 text-xs font-semibold text-success hover:bg-success/20"
              >
                ✅ 3× setCount(prev =&gt; prev + 1)
              </button>
              <button
                type="button"
                onClick={handleDelayedClosure}
                className="rounded-lg border border-border-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-elevated"
              >
                ⏱️ اختبار Closure (+5 مع setTimeout)
              </button>
              <button
                type="button"
                onClick={() => {
                  setCount(0);
                  setQueueLog([]);
                  setDelayedMessage(null);
                }}
                className="rounded-lg border border-border bg-surface px-3 py-2 text-xs text-ink-muted hover:text-ink"
              >
                تصفير
              </button>
            </div>
          </div>

          {delayedMessage && (
            <div className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-xs font-medium text-ink">
              {delayedMessage}
            </div>
          )}

          {queueLog.length > 0 && (
            <div
              dir="ltr"
              className="rounded-lg border border-border bg-code-bg p-4 font-mono text-xs leading-relaxed text-ink-secondary"
            >
              <div className="mb-1.5 text-[11px] text-ink-muted">React Fiber Update Queue Trace:</div>
              {queueLog.map((line, i) => (
                <div key={i} className={i === queueLog.length - 1 ? 'mt-1 font-semibold text-accent' : ''}>
                  {line}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'immutability' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-bg p-5">
            <div>
              <div className="text-xs text-ink-muted">الـ State المرسومة على الشاشة</div>
              <div className="mt-1 font-mono text-lg font-bold text-ink" dir="ltr">
                {`{ name: "${user.name}", age: ${user.age} }`}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDirectMutation}
                className="rounded-lg border border-danger/45 bg-danger/12 px-3.5 py-2 font-mono text-xs font-semibold text-danger hover:bg-danger/20"
              >
                ❌ user.age++; setUser(user)
              </button>
              <button
                type="button"
                onClick={handleImmutableUpdate}
                className="rounded-lg border border-success/45 bg-success/12 px-3.5 py-2 font-mono text-xs font-semibold text-success hover:bg-success/20"
              >
                ✅ setUser(p =&gt; (&#123;...p, age: p.age + 1&#125;))
              </button>
            </div>
          </div>

          <p className="text-xs text-ink-secondary">
            جرّب تدوس الزرار الأحمر 3 مرات (هتلاقي الشاشة مجمدة على 20!) وبعدين دوس الزرار الأخضر مرة
            واحدة — هتشوف العمر نط فجأة لـ 24 لأن الـ Object كان بيتغير في الذاكرة بصمت بدون Re-render!
          </p>

          {mutationLog.length > 0 && (
            <div className="space-y-1.5 rounded-lg border border-border bg-code-bg p-3.5 text-xs text-ink-secondary">
              {mutationLog.map((item, idx) => (
                <div key={idx}>{item}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
