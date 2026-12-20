import { useEffect, useState, type FC, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Check, Copy, Download, Loader2 } from 'lucide-react';
import type { SyllabusData } from '../types/curriculum';

interface MaterialTabProps {
  markdown: string;
  syllabus: SyllabusData | null;
  isStreaming: boolean;
  targetChapter: number | null;
  onClearTargetChapter: () => void;
}

function extractHeadingText(children: ReactNode): string {
  if (typeof children === 'string') return children;
  if (typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(extractHeadingText).join('');
  if (children && typeof children === 'object' && 'props' in children) {
    const props = (children as { props?: { children?: ReactNode } }).props;
    return extractHeadingText(props?.children);
  }
  return '';
}

function headingToAnchorId(text: string): string | undefined {
  const match = text.match(/bab\s*0*(\d+)/i);
  if (match) {
    return `bab-${Number(match[1])}`;
  }
  return undefined;
}

export const MaterialTab: FC<MaterialTabProps> = ({
  markdown,
  syllabus,
  isStreaming,
  targetChapter,
  onClearTargetChapter,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!targetChapter || !markdown) return;
    const timer = window.setTimeout(() => {
      const el = document.getElementById(`bab-${targetChapter}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      onClearTargetChapter();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [targetChapter, markdown, onClearTargetChapter]);

  const handleCopy = async () => {
    if (!markdown) return;
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: ignore if clipboard permission blocked in iframe
    }
  };

  const handleDownload = () => {
    if (!markdown) return;
    const slug = (syllabus?.courseTitle ?? 'modul-pelatihan')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug || 'modul-eduforge'}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const jumpToChapter = (chapterNumber: number) => {
    const el = document.getElementById(`bab-${chapterNumber}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (!markdown && isStreaming) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center text-center gap-3 min-h-[320px]">
        <Loader2 className="w-6 h-6 text-[#0F4C81] animate-spin" />
        <p className="font-display text-lg font-semibold text-slate-900">
          Agen 2 sedang menulis modul pembelajaran...
        </p>
        <p className="text-sm text-slate-600 max-w-md">
          Materi terstruktur dalam format Markdown akan muncul secara langsung begitu paragraf pertama siap.
        </p>
      </div>
    );
  }

  if (!markdown) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center text-center gap-2 min-h-[280px]">
        <p className="font-display text-lg font-semibold text-slate-900">
          Materi modul belum tersedia
        </p>
        <p className="text-sm text-slate-600 max-w-md">
          Agen 2 akan menulis modul bacaan lengkap setelah Agen 1 menyelesaikan peta silabus.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-medium text-[#0F4C81]">
            Agen 2 · Penulis Materi &amp; Studi Kasus
          </span>
          <span aria-hidden="true">·</span>
          <span>Format Markdown</span>
          {isStreaming && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 text-[#0F4C81] font-medium">
                <Loader2 className="w-3 h-3 animate-spin" />
                Menulis langsung
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Tersalin' : 'Salin Markdown'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Unduh .md
          </button>
        </div>
      </div>

      {syllabus && syllabus.chapters.length > 0 && (
        <div className="px-6 py-3 border-b border-slate-200 flex items-center gap-2 overflow-x-auto">
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap shrink-0 mr-1">
            Lompat ke bab:
          </span>
          {syllabus.chapters.map((ch) => (
            <button
              key={ch.chapterNumber}
              type="button"
              onClick={() => jumpToChapter(ch.chapterNumber)}
              className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-[#0F4C81] hover:bg-slate-100 rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums"
            >
              Bab {ch.chapterNumber}
            </button>
          ))}
        </div>
      )}

      <div className="px-6 py-8 lg:px-10 lg:py-10">
        <article className="max-w-[72ch] mx-auto text-slate-700">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ children }) => (
                <h1 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 mb-5 text-balance">
                  {children}
                </h1>
              ),
              h2: ({ children }) => {
                const raw = extractHeadingText(children);
                const anchor = headingToAnchorId(raw);
                return (
                  <h2
                    id={anchor}
                    className="font-display text-xl lg:text-2xl font-bold tracking-tight text-slate-900 mt-10 mb-4 pt-6 border-t border-slate-200 scroll-mt-24 first:mt-0 first:pt-0 first:border-t-0"
                  >
                    {children}
                  </h2>
                );
              },
              h3: ({ children }) => (
                <h3 className="font-display text-lg font-semibold text-slate-900 mt-6 mb-2.5">
                  {children}
                </h3>
              ),
              h4: ({ children }) => (
                <h4 className="text-sm font-semibold text-slate-900 mt-4 mb-1.5">
                  {children}
                </h4>
              ),
              p: ({ children }) => (
                <p className="text-[15px] leading-[1.7] text-slate-700 mb-4">{children}</p>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-5 space-y-1.5 mb-5 text-[15px] leading-[1.65] text-slate-700">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-5 space-y-1.5 mb-5 text-[15px] leading-[1.65] text-slate-700">
                  {children}
                </ol>
              ),
              li: ({ children }) => <li className="pl-1">{children}</li>,
              strong: ({ children }) => (
                <strong className="font-semibold text-slate-900">{children}</strong>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-5 px-5 py-4 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700">
                  {children}
                </blockquote>
              ),
              hr: () => <hr className="my-8 border-slate-200" />,
              table: ({ children }) => (
                <div className="my-6 overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-sm text-left border-collapse">
                    {children}
                  </table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-900 font-semibold">
                  {children}
                </thead>
              ),
              tbody: ({ children }) => (
                <tbody className="divide-y divide-slate-200 bg-white">{children}</tbody>
              ),
              th: ({ children }) => (
                <th className="px-4 py-2.5 text-xs font-semibold text-slate-900 whitespace-nowrap">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="px-4 py-2.5 text-sm text-slate-700 align-top tabular-nums">
                  {children}
                </td>
              ),
              code: ({ className, children }) => {
                const isBlock = Boolean(className);
                if (isBlock) {
                  return (
                    <code className="block p-4 my-4 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs leading-relaxed overflow-x-auto">
                      {children}
                    </code>
                  );
                }
                return (
                  <code className="px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded font-mono text-[13px]">
                    {children}
                  </code>
                );
              },
              pre: ({ children }) => <pre className="my-0 bg-transparent">{children}</pre>,
              a: ({ href, children }) => {
                const isHash = href?.startsWith('#');
                return (
                  <a
                    href={href}
                    rel={isHash ? undefined : 'noopener noreferrer'}
                    target={isHash ? undefined : '_blank'}
                    className="text-[#0F4C81] underline decoration-slate-300 underline-offset-4 hover:decoration-[#0F4C81]"
                  >
                    {children}
                  </a>
                );
              },
            }}
          >
            {markdown}
          </ReactMarkdown>
        </article>
      </div>
    </div>
  );
};
