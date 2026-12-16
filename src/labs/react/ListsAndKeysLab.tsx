import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';

interface UserItem {
  id: string;
  name: string;
}

const INITIAL_USERS: UserItem[] = [
  { id: 'u-ahmed', name: 'أحمد' },
  { id: 'u-omar', name: 'عمر' },
  { id: 'u-sara', name: 'سارة' },
];

function UserNoteRow({
  user,
  keyDisplay,
  onDelete,
  onMountEvent,
}: {
  user: UserItem;
  keyDisplay: string;
  onDelete: () => void;
  onMountEvent: (msg: string) => void;
}) {
  // Local state inside the child row to demonstrate state corruption!
  const [note, setNote] = useState('');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    onMountEvent(`Mount Row [${user.name}] (key=${keyDisplay})`);
    return () => onMountEvent(`Unmount Row [${user.name}] (key=${keyDisplay})`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-border bg-bg p-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => setChecked(e.target.checked)}
        className="h-4 w-4 accent-[var(--token-accent)]"
        aria-label={`تحديد ${user.name}`}
      />
      <div className="min-w-20">
        <div className="text-sm font-bold text-ink">{user.name}</div>
        <div className="font-mono text-[10px] text-ink-muted" dir="ltr">
          key={keyDisplay}
        </div>
      </div>
      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={`اكتب ملاحظة تخص ${user.name}...`}
        className="min-w-44 flex-1 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
      />
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex items-center gap-1 rounded-md border border-danger/30 bg-danger/10 px-2.5 py-1.5 text-xs text-danger hover:bg-danger/20"
      >
        <Trash2 className="h-3.5 w-3.5" />
        حذف
      </button>
    </div>
  );
}

export default function ListsAndKeysLab() {
  const [strategy, setStrategy] = useState<'index' | 'id' | 'random'>('index');
  const [users, setUsers] = useState<UserItem[]>(INITIAL_USERS);
  const [parentRenderCount, setParentRenderCount] = useState(1);
  const [logs, setLogs] = useState<string[]>([]);
  const [nextNum, setNextNum] = useState(1);

  function pushLog(msg: string) {
    setLogs((prev) => [msg, ...prev].slice(0, 6));
  }

  function handleSwitchStrategy(next: 'index' | 'id' | 'random') {
    setStrategy(next);
    setUsers(INITIAL_USERS);
    setLogs([]);
  }

  function handlePrepend() {
    const names = ['منى', 'كريم', 'ليلى', 'يوسف', 'ندى'];
    const name = names[(nextNum - 1) % names.length];
    setNextNum((n) => n + 1);
    setUsers((prev) => [{ id: `u-new-${Date.now()}-${nextNum}`, name }, ...prev]);
  }

  function handleReverse() {
    setUsers((prev) => [...prev].reverse());
  }

  function handleDelete(id: string) {
    setUsers((prev) => prev.filter((u) => u.id !== id));
  }

  return (
    <div className="space-y-4">
      {/* Strategy Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated/60 p-3.5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleSwitchStrategy('index')}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
              strategy === 'index'
                ? 'border-danger bg-danger/15 text-danger'
                : 'border-border bg-bg text-ink-secondary'
            }`}
          >
            ❌ key=&#123;index&#125;
          </button>
          <button
            type="button"
            onClick={() => handleSwitchStrategy('id')}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
              strategy === 'id'
                ? 'border-success bg-success/15 text-success'
                : 'border-border bg-bg text-ink-secondary'
            }`}
          >
            ✅ key=&#123;user.id&#125;
          </button>
          <button
            type="button"
            onClick={() => handleSwitchStrategy('random')}
            className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
              strategy === 'random'
                ? 'border-amber-500 bg-amber-500/15 text-amber-400'
                : 'border-border bg-bg text-ink-secondary'
            }`}
          >
            💥 key=&#123;Math.random()&#125;
          </button>
        </div>

        <button
          type="button"
          onClick={() => setParentRenderCount((c) => c + 1)}
          className="rounded-lg border border-border-strong bg-bg px-3 py-1.5 text-xs font-medium text-ink hover:bg-elevated"
        >
          Force Parent Re-render ({parentRenderCount})
        </button>
      </div>

      {/* Instructions */}
      <div className="rounded-lg border border-border bg-code-bg p-3 text-xs leading-relaxed text-ink-secondary">
        {strategy === 'index' && (
          <>
            <strong className="text-danger">جرّب الفخ:</strong> اكتب &ldquo;ملاحظة لأحمد&rdquo; وعلم على
            الـ Checkbox بتاع <strong className="text-ink">أحمد</strong>، وبعدين امسح أحمد أو دوس
            &ldquo;إضافة في الأول&rdquo;. هتلاقي ملاحظة أحمد والـ Checkbox اتلزقوا في الشخص الغلط!
          </>
        )}
        {strategy === 'id' && (
          <>
            <strong className="text-success">الوضع السليم:</strong> كل صف مربوط بـ{' '}
            <code>user.id</code> ثابت. امسح أو اعكس الترتيب أو أضف في الأول — كل ملاحظة بتفضل لازقة في
            صاحبها الصح!
          </>
        )}
        {strategy === 'random' && (
          <>
            <strong className="text-amber-400">كارثة Math.random():</strong> اكتب حرف في أي خانة وبعدين
            دوس &ldquo;Force Parent Re-render&rdquo; — هتلاقي كل الصفوف اتعملها Unmount &amp; Mount
            واتمسح كل اللي كتبته!
          </>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handlePrepend}
          className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-bold text-accent-ink hover:opacity-90"
        >
          + إضافة مستخدم في الأول (Prepend)
        </button>
        <button
          type="button"
          onClick={handleReverse}
          className="rounded-lg border border-border bg-bg px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-elevated"
        >
          عكس الترتيب (Reverse)
        </button>
        <button
          type="button"
          onClick={() => {
            setUsers(INITIAL_USERS);
            setLogs([]);
          }}
          className="rounded-lg border border-border bg-bg px-3.5 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
        >
          إعادة القائمة
        </button>
      </div>

      {/* Live List */}
      <div className="space-y-2">
        {users.map((user, index) => {
          const computedKey =
            strategy === 'index'
              ? String(index)
              : strategy === 'id'
              ? user.id
              : Math.random().toFixed(4);

          return (
            <UserNoteRow
              key={computedKey}
              user={user}
              keyDisplay={computedKey}
              onDelete={() => handleDelete(user.id)}
              onMountEvent={pushLog}
            />
          );
        })}
      </div>

      {/* Mount / Unmount Log */}
      {logs.length > 0 && (
        <div
          dir="ltr"
          className="rounded-lg border border-border bg-code-bg p-3 font-mono text-[11px] text-ink-secondary"
        >
          <div className="mb-1 text-ink-muted">Fiber Mount / Unmount Events:</div>
          {logs.map((entry, idx) => (
            <div key={idx}>{entry}</div>
          ))}
        </div>
      )}
    </div>
  );
}
