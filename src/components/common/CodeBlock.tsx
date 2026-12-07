import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
  maxHeightClass?: string;
}

const KEYWORDS = new Set([
  'public',
  'private',
  'protected',
  'class',
  'interface',
  'extends',
  'implements',
  'static',
  'void',
  'int',
  'double',
  'float',
  'char',
  'boolean',
  'bool',
  'String',
  'return',
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'new',
  'import',
  'from',
  'def',
  'elif',
  'in',
  'not',
  'and',
  'or',
  'True',
  'False',
  'None',
  'true',
  'false',
  'null',
  'let',
  'const',
  'var',
  'function',
  'async',
  'await',
  'try',
  'catch',
  'except',
  'finally',
  'throw',
  'raise',
  'struct',
  'include',
  'using',
  'namespace',
  'std',
  'cout',
  'cin',
  'endl',
  'printf',
  'scanf',
  'sizeof',
  'this',
  'super',
  'self',
  'print',
  'println',
  'console',
  'log',
]);

function highlightLine(line: string): React.ReactNode[] {
  // Handle single-line comments first
  const commentIndex = (() => {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === "'" && !inDouble && line[i - 1] !== '\\') inSingle = !inSingle;
      else if (ch === '"' && !inSingle && line[i - 1] !== '\\') inDouble = !inDouble;
      else if (!inSingle && !inDouble) {
        if (ch === '/' && line[i + 1] === '/') return i;
        if (ch === '#' && !line.trimStart().startsWith('#include')) return i;
      }
    }
    return -1;
  })();

  const codePart = commentIndex >= 0 ? line.slice(0, commentIndex) : line;
  const commentPart = commentIndex >= 0 ? line.slice(commentIndex) : '';

  const tokenRegex = /("(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(codePart)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <span key={`p_${keyIdx++}`} className="text-slate-200">
          {codePart.slice(lastIndex, match.index)}
        </span>
      );
    }
    const token = match[0];
    if (token.startsWith('"') || token.startsWith("'")) {
      nodes.push(
        <span key={`s_${keyIdx++}`} className="text-emerald-300">
          {token}
        </span>
      );
    } else if (/^\d/.test(token)) {
      nodes.push(
        <span key={`n_${keyIdx++}`} className="text-amber-300">
          {token}
        </span>
      );
    } else if (KEYWORDS.has(token)) {
      nodes.push(
        <span key={`k_${keyIdx++}`} className="text-sky-300 font-medium">
          {token}
        </span>
      );
    } else {
      nodes.push(
        <span key={`i_${keyIdx++}`} className="text-slate-100">
          {token}
        </span>
      );
    }
    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < codePart.length) {
    nodes.push(
      <span key={`tail_${keyIdx++}`} className="text-slate-200">
        {codePart.slice(lastIndex)}
      </span>
    );
  }

  if (commentPart) {
    nodes.push(
      <span key={`c_${keyIdx++}`} className="text-slate-400 italic">
        {commentPart}
      </span>
    );
  }

  return nodes.length ? nodes : [<span key="empty">&nbsp;</span>];
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language,
  title,
  showLineNumbers = true,
  maxHeightClass = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const lines = code.replace(/\n$/, '').split('\n');

  return (
    <div className="rounded-lg border border-slate-800 bg-[#0b1120] overflow-hidden text-slate-100">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-800 bg-[#0f172a]">
        <div className="flex items-center gap-2">
          {language && (
            <span className="px-2 py-0.5 text-[11px] font-mono font-medium uppercase tracking-wider rounded bg-slate-800 text-sky-300 border border-slate-700">
              {language}
            </span>
          )}
          {title && <span className="text-xs font-medium text-slate-300">{title}</span>}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code to clipboard"
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className={`overflow-x-auto ${maxHeightClass}`}>
        <pre className="p-3.5 text-[13px] leading-6 font-mono m-0">
          <code>
            {lines.map((line, idx) => (
              <div key={idx} className="table-row">
                {showLineNumbers && (
                  <span className="table-cell select-none pr-4 text-right text-slate-500 text-xs w-8">
                    {idx + 1}
                  </span>
                )}
                <span className="table-cell whitespace-pre">{highlightLine(line)}</span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
};
