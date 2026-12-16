import { useState } from 'react';
import { ArrowLeft, ArrowRight, Lock, Unlock } from 'lucide-react';

interface HistoryEntry {
  url: string;
  redirectedFrom?: string;
}

export default function RouterLab() {
  const [stack, setStack] = useState<HistoryEntry[]>([{ url: '/' }]);
  const [index, setIndex] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [useReplace, setUseReplace] = useState(false);
  const [sidebarNote, setSidebarNote] = useState('');
  const [loopWarning, setLoopWarning] = useState<string | null>(null);

  const current = stack[index];
  const [pathname, rawSearch = ''] = current.url.split('?');
  const searchParams = new URLSearchParams(rawSearch);

  function pushUrl(nextUrl: string, options?: { replace?: boolean }) {
    setLoopWarning(null);

    // Simulate ProtectedRoute check for /dashboard*
    if (nextUrl.startsWith('/dashboard') && !isLoggedIn) {
      if (useReplace || options?.replace) {
        setStack((prev) => {
          const base = prev.slice(0, index + 1);
          const replaced = [...base];
          replaced[replaced.length - 1] = { url: '/login', redirectedFrom: nextUrl };
          return replaced;
        });
      } else {
        // Without replace: /dashboard gets pushed THEN /login gets pushed -> Back Loop trap!
        setStack((prev) => [
          ...prev.slice(0, index + 1),
          { url: nextUrl },
          { url: '/login', redirectedFrom: nextUrl },
        ]);
        setIndex((i) => i + 2);
      }
      return;
    }

    if (options?.replace) {
      setStack((prev) => {
        const copy = prev.slice(0, index + 1);
        copy[copy.length - 1] = { url: nextUrl };
        return copy;
      });
    } else {
      setStack((prev) => [...prev.slice(0, index + 1), { url: nextUrl }]);
      setIndex((i) => i + 1);
    }
  }

  function handleBack() {
    if (index === 0) return;
    const prevEntry = stack[index - 1];
    if (prevEntry.url.startsWith('/dashboard') && !isLoggedIn) {
      setLoopWarning(
        '💥 Back Button Loop! زرار Back رجّعك لـ /dashboard اللي رجعت حولتك تاني لـ /login لأنك ما استخدمتش { replace: true }!'
      );
      return;
    }
    setLoopWarning(null);
    setIndex((i) => i - 1);
  }

  function handleForward() {
    if (index >= stack.length - 1) return;
    setLoopWarning(null);
    setIndex((i) => i + 1);
  }

  function setFilterParam(key: string, val: string) {
    const next = new URLSearchParams(rawSearch);
    if (val === 'all') next.delete(key);
    else next.set(key, val);
    const qs = next.toString();
    pushUrl(qs ? `/products?${qs}` : '/products');
  }

  const productMatch = pathname.match(/^\/products\/(\d+)$/);

  return (
    <div className="space-y-4">
      {/* Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-elevated/60 p-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsLoggedIn((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-semibold ${
              isLoggedIn
                ? 'border-success/50 bg-success/15 text-success'
                : 'border-danger/40 bg-danger/10 text-danger'
            }`}
          >
            {isLoggedIn ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            {isLoggedIn ? 'مسجل دخول (Authenticated)' : 'غير مسجل (Guest)'}
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 text-ink-secondary">
            <input
              type="checkbox"
              checked={useReplace}
              onChange={(e) => setUseReplace(e.target.checked)}
              className="accent-[var(--token-accent)]"
            />
            <span>
              تفعيل <code className="text-accent">{`{ replace: true }`}</code> في الـ Redirect
            </span>
          </label>
        </div>

        <span className="font-mono text-[11px] text-ink-muted">
          جرّب تدخل /dashboard وإنت Guest وبعدين دوس Back!
        </span>
      </div>

      {/* Mini Simulated Browser */}
      <div className="overflow-hidden rounded-xl border border-border-strong bg-bg">
        {/* Browser Chrome Bar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-elevated px-3 py-2.5">
          <div className="flex items-center gap-1" dir="ltr">
            <button
              type="button"
              onClick={handleBack}
              disabled={index === 0}
              className="rounded border border-border bg-surface p-1.5 text-ink-secondary hover:text-ink disabled:opacity-35"
              title="Back"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleForward}
              disabled={index >= stack.length - 1}
              className="rounded border border-border bg-surface p-1.5 text-ink-secondary hover:text-ink disabled:opacity-35"
              title="Forward"
            >
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div
            dir="ltr"
            className="flex-1 truncate rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-xs text-ink"
          >
            <span className="text-ink-muted">https://app.local</span>
            <span className="text-accent">{current.url}</span>
          </div>
        </div>

        {/* Simulated Nav Links */}
        <div className="flex flex-wrap gap-1.5 border-b border-border bg-surface/60 px-3 py-2 text-xs">
          {[
            { label: 'Home /', path: '/' },
            { label: 'Products + SearchParams', path: '/products?category=phones&page=1' },
            { label: 'Product :42', path: '/products/42' },
            { label: 'Dashboard (Protected)', path: '/dashboard' },
            { label: 'Dashboard / Settings', path: '/dashboard/settings' },
          ].map((link) => {
            const active = pathname === link.path.split('?')[0];
            return (
              <button
                key={link.path}
                type="button"
                onClick={() => pushUrl(link.path)}
                className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? 'bg-accent text-accent-ink font-semibold'
                    : 'bg-elevated text-ink-secondary hover:text-ink'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>

        {/* Simulated Page Viewport */}
        <div className="p-4">
          {loopWarning && (
            <div className="mb-3 rounded-lg border border-danger/50 bg-danger/12 p-3 text-xs font-semibold text-danger">
              {loopWarning}
            </div>
          )}

          {pathname === '/' && (
            <div className="space-y-2 text-xs text-ink-secondary">
              <div className="text-sm font-bold text-ink">الصفحة الرئيسية (Home)</div>
              <p>
                لاحظ إن التنقل بين الروابط فوق بيغيّر شريط العنوان عبر{' '}
                <code>history.pushState</code> من غير Full Page Reload.
              </p>
            </div>
          )}

          {pathname === '/login' && (
            <div className="space-y-2.5 text-xs">
              <div className="text-sm font-bold text-ink">صفحة تسجيل الدخول (/login)</div>
              {current.redirectedFrom && (
                <div className="rounded bg-elevated p-2 font-mono text-[11px] text-accent" dir="ltr">
                  location.state.from = &quot;{current.redirectedFrom}&quot;
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setIsLoggedIn(true);
                  pushUrl(current.redirectedFrom ?? '/dashboard', { replace: true });
                }}
                className="rounded-lg bg-success px-3.5 py-1.5 font-semibold text-bg"
              >
                سجّل دخول وارجع تلقائياً لـ {current.redirectedFrom ?? '/dashboard'}
              </button>
            </div>
          )}

          {pathname === '/products' && (
            <div className="space-y-3 text-xs">
              <div className="text-sm font-bold text-ink">
                URL as State (<code>useSearchParams</code>)
              </div>
              <div className="flex flex-wrap gap-2">
                {['all', 'phones', 'laptops'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilterParam('category', cat)}
                    className={`rounded border px-2.5 py-1 font-mono ${
                      (searchParams.get('category') ?? 'all') === cat
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-border bg-surface text-ink-secondary'
                    }`}
                  >
                    category={cat}
                  </button>
                ))}
                {['1', '2', '3'].map((pg) => (
                  <button
                    key={pg}
                    type="button"
                    onClick={() => setFilterParam('page', pg)}
                    className={`rounded border px-2.5 py-1 font-mono ${
                      (searchParams.get('page') ?? '1') === pg
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-border bg-surface text-ink-secondary'
                    }`}
                  >
                    page={pg}
                  </button>
                ))}
              </div>
              <div className="rounded bg-code-bg p-2.5 font-mono text-[11px] text-ink-secondary" dir="ltr">
                searchParams.get(&apos;category&apos;) → &quot;{searchParams.get('category') ?? 'null'}&quot; |
                page → &quot;{searchParams.get('page') ?? '1'}&quot;
              </div>
            </div>
          )}

          {productMatch && (
            <div className="space-y-2 text-xs">
              <div className="text-sm font-bold text-ink">
                Dynamic Param Route (<code>/products/:productId</code>)
              </div>
              <div className="rounded bg-code-bg p-2.5 font-mono text-[11px] text-ink-secondary" dir="ltr">
                useParams() → &#123; productId: &quot;{productMatch[1]}&quot; &#125; (typeof === &quot;string&quot; ⚠️)
              </div>
            </div>
          )}

          {pathname.startsWith('/dashboard') && (
            <div className="grid gap-3 sm:grid-cols-3">
              {/* Persistent Layout Sidebar */}
              <div className="space-y-2 rounded-lg border border-success/35 bg-surface p-3">
                <div className="text-[11px] font-bold text-success">
                  DashboardLayout (ثابت — لا يُعاد بناؤه!)
                </div>
                <input
                  type="text"
                  value={sidebarNote}
                  onChange={(e) => setSidebarNote(e.target.value)}
                  placeholder="اكتب هنا وبدّل بين Overview و Settings..."
                  className="w-full rounded border border-border bg-bg px-2 py-1 text-[11px] text-ink"
                />
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => pushUrl('/dashboard')}
                    className="rounded border border-border px-2 py-1 font-mono text-[10px]"
                  >
                    index
                  </button>
                  <button
                    type="button"
                    onClick={() => pushUrl('/dashboard/settings')}
                    className="rounded border border-border px-2 py-1 font-mono text-[10px]"
                  >
                    settings
                  </button>
                </div>
              </div>

              {/* <Outlet /> Area */}
              <div className="rounded-lg border border-dashed border-accent/50 bg-surface p-3 sm:col-span-2">
                <div className="font-mono text-[10px] text-accent">&lt;Outlet /&gt;</div>
                <div className="mt-1 text-sm font-bold text-ink">
                  {pathname === '/dashboard'
                    ? 'Overview (Index Route)'
                    : 'Settings (Nested Child Route)'}
                </div>
                <p className="mt-1 text-xs text-ink-secondary">
                  لاحظ إن الكلام اللي كتبته في الـ Sidebar فضل موجود رغم إن الـ &lt;Outlet /&gt;
                  اتبدّل بالكامل!
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live History Stack Inspector */}
      <div className="rounded-lg border border-border bg-code-bg p-3 font-mono text-[11px]" dir="ltr">
        <div className="mb-1.5 text-ink-muted">Browser History Stack (index = {index}):</div>
        <div className="flex flex-wrap gap-1.5">
          {stack.map((entry, idx) => (
            <span
              key={idx}
              className={`rounded border px-2 py-0.5 ${
                idx === index
                  ? 'border-accent bg-accent/15 font-bold text-accent'
                  : idx < index
                  ? 'border-border bg-surface text-ink-secondary'
                  : 'border-border bg-surface/40 text-ink-muted opacity-60'
              }`}
            >
              [{idx}] {entry.url}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
