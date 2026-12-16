import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { createHeadingSlugger } from '../lib/slugify';
import { CodeBlock } from './CodeBlock';

interface MarkdownRendererProps {
  markdown: string;
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return '';
}

export function MarkdownRenderer({ markdown }: MarkdownRendererProps) {
  const slugger = createHeadingSlugger();

  const components: Components = {
    h2({ children }) {
      const id = slugger(extractText(children));
      return (
        <h2 id={id} tabIndex={-1} className="group relative scroll-mt-24">
          {children}
        </h2>
      );
    },
    h3({ children }) {
      const id = slugger(extractText(children));
      return (
        <h3 id={id} tabIndex={-1} className="group relative scroll-mt-24">
          {children}
        </h3>
      );
    },
    pre({ children }) {
      if (isValidElement<{ className?: string; children?: ReactNode }>(children)) {
        const className = children.props.className ?? '';
        const match = /language-([\w-]+)/.exec(className);
        const language = match ? match[1] : 'text';
        const codeText = extractText(children.props.children);
        return <CodeBlock code={codeText} language={language} />;
      }
      return <pre>{children}</pre>;
    },
    code({ className, children, ...rest }) {
      const isBlock = Boolean(className && className.includes('language-'));
      if (isBlock) {
        return (
          <code className={className} {...rest}>
            {children}
          </code>
        );
      }
      const rawInline = extractText(children);
      // Only prevent wrap on compact tokens so long identifiers never overflow 360px mobile
      const keepTogether = rawInline.length > 0 && rawInline.length <= 16;
      return (
        <code
          dir="ltr"
          className={`rounded border border-border bg-elevated px-1.5 py-0.5 font-mono text-[0.86em] text-accent ${
            keepTogether ? 'whitespace-nowrap' : '[overflow-wrap:anywhere]'
          }`}
          {...rest}
        >
          {children}
        </code>
      );
    },
    table({ children }) {
      return (
        <div className="ui-surface my-6 overflow-x-auto">
          <table className="w-full border-collapse text-sm">{children}</table>
        </div>
      );
    },
    thead({ children }) {
      return <thead className="border-b border-border bg-elevated/80">{children}</thead>;
    },
    th({ children }) {
      return (
        <th className="px-4 py-3 text-start text-xs font-bold text-ink">{children}</th>
      );
    },
    td({ children }) {
      return (
        <td className="border-t border-border px-4 py-3 align-top leading-relaxed text-ink-secondary">
          {children}
        </td>
      );
    },
    a({ href, children }) {
      const isExternal = href?.startsWith('http');
      return (
        <a
          href={href}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
        >
          {children}
        </a>
      );
    },
  };

  return (
    <div className="editorial-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={components}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
