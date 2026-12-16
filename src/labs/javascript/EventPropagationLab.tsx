import { useRef, useState } from 'react';

interface PropagationStep {
  node: string;
  phase: 'Capturing (1)' | 'Target (2)' | 'Bubbling (3)';
  target: string;
  currentTarget: string;
  stopped?: string;
}

const NODES = ['window', 'document', '#grandparent', '#parent', '#child'] as const;
type NodeId = (typeof NODES)[number];

export default function EventPropagationLab() {
  const [captureEnabled, setCaptureEnabled] = useState<Record<NodeId, boolean>>({
    window: false,
    document: false,
    '#grandparent': true,
    '#parent': true,
    '#child': false,
  });
  const [stopAtNode, setStopAtNode] = useState<NodeId | 'none'>('none');
  const [stopPhase, setStopPhase] = useState<'capture' | 'bubble'>('bubble');
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [activePhase, setActivePhase] = useState<'capture' | 'target' | 'bubble' | null>(null);
  const [steps, setSteps] = useState<PropagationStep[]>([]);
  const timersRef = useRef<number[]>([]);

  function clearTimers() {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  }

  function simulateClick(clickedTarget: NodeId) {
    clearTimers();
    const targetIdx = NODES.indexOf(clickedTarget);
    const pathDown = NODES.slice(0, targetIdx); // Ancestors
    const pathUp = [...pathDown].reverse();

    const planned: PropagationStep[] = [];
    let stopped = false;

    // Phase 1: Capturing (down)
    for (const node of pathDown) {
      if (stopped) break;
      if (captureEnabled[node]) {
        const hitStop = stopAtNode === node && stopPhase === 'capture';
        planned.push({
          node,
          phase: 'Capturing (1)',
          target: clickedTarget,
          currentTarget: node,
          stopped: hitStop ? 'e.stopPropagation() أوقف النزول للـ Target!' : undefined,
        });
        if (hitStop) stopped = true;
      }
    }

    // Phase 2: Target
    if (!stopped) {
      const hitStop = stopAtNode === clickedTarget;
      planned.push({
        node: clickedTarget,
        phase: 'Target (2)',
        target: clickedTarget,
        currentTarget: clickedTarget,
        stopped: hitStop ? 'e.stopPropagation() أوقف الصعود (Bubbling)!' : undefined,
      });
      if (hitStop) stopped = true;
    }

    // Phase 3: Bubbling (up)
    if (!stopped) {
      for (const node of pathUp) {
        const hitStop = stopAtNode === node && stopPhase === 'bubble';
        planned.push({
          node,
          phase: 'Bubbling (3)',
          target: clickedTarget,
          currentTarget: node,
          stopped: hitStop ? 'e.stopPropagation() أوقف الصعود هنا!' : undefined,
        });
        if (hitStop) break;
      }
    }

    setSteps([]);

    planned.forEach((step, i) => {
      const t = window.setTimeout(() => {
        setActiveNode(step.node);
        setActivePhase(
          step.phase.startsWith('Cap')
            ? 'capture'
            : step.phase.startsWith('Tar')
            ? 'target'
            : 'bubble'
        );
        setSteps((prev) => [...prev, step]);
      }, i * 420);
      timersRef.current.push(t);
    });

    const endTimer = window.setTimeout(() => {
      setActiveNode(null);
      setActivePhase(null);
    }, planned.length * 420 + 450);
    timersRef.current.push(endTimer);
  }

  function ringStyle(node: NodeId) {
    if (activeNode !== node) return 'border-border';
    if (activePhase === 'capture') return 'border-sky-400 bg-sky-500/12';
    if (activePhase === 'target') return 'border-accent bg-accent/15';
    return 'border-success bg-success/12';
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="grid gap-3 rounded-lg border border-border bg-elevated/60 p-3.5 text-xs md:grid-cols-2">
        <div>
          <div className="mb-2 font-semibold text-ink">
            تفعيل <code className="text-sky-400">{`{ capture: true }`}</code> على:
          </div>
          <div className="flex flex-wrap gap-2">
            {(['window', 'document', '#grandparent', '#parent'] as NodeId[]).map((n) => (
              <label key={n} className="inline-flex cursor-pointer items-center gap-1.5 font-mono">
                <input
                  type="checkbox"
                  checked={captureEnabled[n]}
                  onChange={(e) =>
                    setCaptureEnabled((prev) => ({ ...prev, [n]: e.target.checked }))
                  }
                  className="accent-sky-400"
                />
                <span className="text-ink-secondary">{n}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-ink">وضع <code>stopPropagation()</code> عند:</span>
          <select
            value={stopAtNode}
            onChange={(e) => setStopAtNode(e.target.value as NodeId | 'none')}
            className="rounded border border-border bg-bg px-2 py-1 font-mono text-xs text-ink"
          >
            <option value="none">بدون إيقاف</option>
            <option value="#grandparent">#grandparent</option>
            <option value="#parent">#parent</option>
            <option value="#child">#child</option>
          </select>
          {stopAtNode !== 'none' && stopAtNode !== '#child' && (
            <select
              value={stopPhase}
              onChange={(e) => setStopPhase(e.target.value as 'capture' | 'bubble')}
              className="rounded border border-border bg-bg px-2 py-1 font-mono text-xs text-ink"
            >
              <option value="capture">في Capturing</option>
              <option value="bubble">في Bubbling</option>
            </select>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[11px] text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Phase 1: Capturing (لتحت)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" /> Phase 2: Target
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-success" /> Phase 3: Bubbling (لفوق)
        </span>
      </div>

      {/* Interactive Nested DOM Visualizer */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div
          dir="ltr"
          className={`rounded-xl border-2 p-3 transition-colors ${ringStyle('window')}`}
        >
          <div className="mb-2 font-mono text-[11px] text-ink-muted">window</div>
          <div className={`rounded-lg border-2 p-3 transition-colors ${ringStyle('document')}`}>
            <div className="mb-2 font-mono text-[11px] text-ink-muted">document</div>
            <div
              onClick={() => simulateClick('#grandparent')}
              className={`cursor-pointer rounded-lg border-2 p-3 transition-colors ${ringStyle(
                '#grandparent'
              )}`}
            >
              <div className="mb-2 font-mono text-xs font-semibold text-ink">
                #grandparent{' '}
                {captureEnabled['#grandparent'] && (
                  <span className="text-[10px] text-sky-400">[capture]</span>
                )}
              </div>
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  simulateClick('#parent');
                }}
                className={`cursor-pointer rounded-lg border-2 p-3 transition-colors ${ringStyle(
                  '#parent'
                )}`}
              >
                <div className="mb-2 font-mono text-xs font-semibold text-ink">
                  #parent{' '}
                  {captureEnabled['#parent'] && (
                    <span className="text-[10px] text-sky-400">[capture]</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    simulateClick('#child');
                  }}
                  className={`w-full rounded-lg border-2 px-4 py-3 font-mono text-xs font-bold text-ink transition-colors hover:border-accent ${ringStyle(
                    '#child'
                  )}`}
                >
                  &lt;button id=&quot;child&quot;&gt; — اضغط هنا لبدء الرحلة
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Trace Table */}
        <div className="flex flex-col rounded-xl border border-border bg-code-bg p-3.5">
          <div className="mb-2 font-mono text-[11px] text-ink-muted" dir="ltr">
            Live Propagation Trace (target vs currentTarget)
          </div>
          {steps.length === 0 ? (
            <div className="flex flex-1 items-center justify-center py-10 text-xs text-ink-muted">
              اضغط على #child (أو #parent) عشان تشوف خطوات الرحلة لحظياً
            </div>
          ) : (
            <ol className="space-y-1.5 font-mono text-[11.5px]" dir="ltr">
              {steps.map((s, idx) => (
                <li
                  key={idx}
                  className="rounded border border-border bg-surface/80 px-2.5 py-2 text-ink-secondary"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={
                        s.phase.startsWith('Cap')
                          ? 'font-semibold text-sky-400'
                          : s.phase.startsWith('Tar')
                          ? 'font-semibold text-accent'
                          : 'font-semibold text-success'
                      }
                    >
                      {idx + 1}. {s.phase}
                    </span>
                    <span className="text-ink">{s.currentTarget}</span>
                  </div>
                  <div className="mt-0.5 text-[10.5px] text-ink-muted">
                    e.target = <span className="text-ink">{s.target}</span> | e.currentTarget ={' '}
                    <span className="text-accent">{s.currentTarget}</span>
                  </div>
                  {s.stopped && (
                    <div className="mt-1 text-[10.5px] font-semibold text-danger" dir="rtl">
                      🛑 {s.stopped}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
