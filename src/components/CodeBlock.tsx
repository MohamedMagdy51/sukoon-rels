import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Highlight, themes } from 'prism-react-renderer';
import { useAppState } from '../lib/storage';

interface CodeBlockProps {
  code: string;
  language?: string;
  compact?: boolean;
}

const LANGUAGE_MAP: Record<string, string> = {
  js: 'javascript',
  jsx: 'jsx',
  ts: 'typescript',
  tsx: 'tsx',
  glsl: 'clike',
  html: 'markup',
  css: 'css',
  json: 'json',
  bash: 'bash',
  sh: 'bash',
  text: 'plain',
  txt: 'plain',
};

const LABEL_MAP: Record<string, string> = {
  js: 'JavaScript',
  javascript: 'JavaScript',
  jsx: 'JSX',
  ts: 'TypeScript',
  tsx: 'TSX',
  glsl: 'GLSL Shader',
  html: 'HTML',
  css: 'CSS',
  json: 'JSON',
  bash: 'Shell',
  text: 'Diagram',
};

export function CodeBlock({ code, language = 'text', compact = false }: CodeBlockProps) {
  const { theme } = useAppState();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const rawLang = language.toLowerCase().trim() || 'text';
  const prismLang = LANGUAGE_MAP[rawLang] ?? rawLang;
  const label = LABEL_MAP[rawLang] ?? rawLang.toUpperCase();
  const trimmedCode = code.replace(/\n$/, '');

  const isDiagram = rawLang === 'text' || rawLang === 'txt' || rawLang === 'plain';

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(trimmedCode);
      setCopied(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }

  return (
    <div
      dir="ltr"
      className={`ui-surface group relative overflow-hidden bg-code-bg text-left ${
        compact ? 'my-3' : 'my-5'
      }`}
    >
      <div className="flex items-center justify-between border-b border-border bg-elevated/60 px-3.5 py-2">
        <span className="font-mono text-xs font-medium text-ink-muted">{label}</span>
        {!isDiagram && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface hover:text-ink"
            aria-label="نسخ الكود"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                <span className="text-success">تم النسخ</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نسخ</span>
              </>
            )}
          </button>
        )}
      </div>

      {isDiagram ? (
        <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-ink-secondary">
          <code>{trimmedCode}</code>
        </pre>
      ) : (
        <Highlight
          theme={theme === 'dark' ? themes.vsDark : themes.github}
          code={trimmedCode}
          language={prismLang}
        >
          {({ style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className={`overflow-x-auto font-mono leading-relaxed ${
                compact ? 'p-3.5 text-xs' : 'p-4 text-[13px]'
              }`}
              style={{ ...style, backgroundColor: 'transparent' }}
            >
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })} className="table-row">
                  <span className="table-cell select-none pr-4 text-right text-[11px] text-ink-muted/55">
                    {i + 1}
                  </span>
                  <span className="table-cell whitespace-pre">
                    {line.map((token, key) => (
                      <span key={key} {...getTokenProps({ token })} />
                    ))}
                  </span>
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      )}
    </div>
  );
}
