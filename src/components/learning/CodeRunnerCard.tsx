import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { ExecutionResponse, ExecutionStatusResponse, LanguageId } from '../../types';
import { executeCode, getExecutionStatus } from '../../services/api';
import { runInBrowserSandbox, supportsBrowserSandbox } from '../../services/browserSandbox';

interface CodeRunnerCardProps {
  title: string;
  instruction: string;
  language: LanguageId;
  starterCode: string;
  sampleInput?: string;
}

export const CodeRunnerCard: React.FC<CodeRunnerCardProps> = ({
  title,
  instruction,
  language,
  starterCode,
  sampleInput = '',
}) => {
  const [code, setCode] = useState(starterCode);
  const [stdin, setStdin] = useState(sampleInput);
  const [status, setStatus] = useState<ExecutionStatusResponse | null>(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResponse | null>(null);
  const [requestError, setRequestError] = useState<string | null>(null);

  useEffect(() => {
    setCode(starterCode);
    setStdin(sampleInput);
    setResult(null);
    setRequestError(null);
  }, [starterCode, sampleInput, language]);

  useEffect(() => {
    let active = true;
    getExecutionStatus()
      .then((res) => {
        if (active) setStatus(res);
      })
      .catch(() => {
        if (active) setStatus(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const dockerReady = Boolean(status?.enabled && status?.docker_available);
  const browserReady = supportsBrowserSandbox(language);
  const canExecute = dockerReady || browserReady;

  const handleRun = async () => {
    setRunning(true);
    setRequestError(null);
    try {
      if (dockerReady) {
        const res = await executeCode({ language, code, stdin });
        setResult(res);
      } else if (browserReady) {
        const localRes = await runInBrowserSandbox({ language, code });
        setResult({
          success: localRes.success,
          status: localRes.success ? 'completed' : 'runtime_error',
          stdout: localRes.stdout,
          stderr: localRes.stderr,
          execution_time_ms: localRes.executionTimeMs,
          message: localRes.success
            ? 'Executed safely inside browser sandbox.'
            : 'Execution finished with errors.',
        });
      }
    } catch (err) {
      setRequestError(
        err instanceof Error ? err.message : 'Unable to execute code.'
      );
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="arena-card p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
          </div>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{instruction}</p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
            canExecute
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          {dockerReady
            ? 'Docker Sandbox Ready'
            : browserReady
              ? 'Browser Sandbox Ready'
              : 'Docker Required for Compiled Languages'}
        </span>
      </div>

      {!canExecute && (
        <div className="rounded-md border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
          Compiling and running {language.toUpperCase()} requires the optional Docker sandbox (`CODE_EXECUTION_ENABLED=true`). Python and JavaScript run directly in the browser sandbox, and Practice Arena Coding Challenges run live in-browser.
        </div>
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="compact-code-editor"
            className="block text-xs font-medium text-[var(--text-secondary)]"
          >
            Code ({language.toUpperCase()})
          </label>
          <button
            type="button"
            onClick={() => {
              setCode(starterCode);
              setResult(null);
            }}
            className="inline-flex items-center gap-1 text-xs text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="w-3 h-3" />
            Reset Starter
          </button>
        </div>
        <textarea
          id="compact-code-editor"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          rows={7}
          spellCheck={false}
          className="w-full rounded-md border border-slate-800 bg-[#0b1120] text-slate-100 font-mono text-[13px] p-3 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
        <div className="sm:col-span-2">
          <label
            htmlFor="compact-code-stdin"
            className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
          >
            Standard Input (Docker mode)
          </label>
          <input
            id="compact-code-stdin"
            type="text"
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Optional stdin lines..."
            className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
        <button
          type="button"
          onClick={handleRun}
          disabled={!canExecute || running}
          className="arena-btn-primary w-full"
        >
          {running ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Running...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Run Code
            </>
          )}
        </button>
      </div>

      {requestError && (
        <div className="rounded-md border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{requestError}</span>
        </div>
      )}

      {result && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Output ({result.status})
              </span>
              {result.execution_time_ms !== null && (
                <span className="font-mono">{result.execution_time_ms} ms</span>
              )}
            </div>
            <pre className="text-xs font-mono whitespace-pre-wrap text-[var(--text-primary)] m-0">
              {result.stdout || '(no stdout)'}
            </pre>
          </div>
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
            <p className="text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Errors / Status
            </p>
            <pre className="text-xs font-mono whitespace-pre-wrap text-red-600 dark:text-red-400 m-0">
              {result.stderr || result.message}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
