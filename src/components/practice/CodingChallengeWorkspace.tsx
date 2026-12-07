import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import { CodingChallenge, LanguageId } from '../../types';
import { runInBrowserSandbox, SandboxRunOutcome } from '../../services/browserSandbox';
import { CodeBlock } from '../common/CodeBlock';

interface CodingChallengeWorkspaceProps {
  challenge: CodingChallenge;
  alreadySolved?: boolean;
  xpLabel?: string;
  lockedResult?: {
    isCorrect: boolean;
    xpAwarded: number;
  };
  onSolvedAttempt: (params: {
    solved: boolean;
    language: LanguageId;
  }) => { xpAwarded?: number } | void;
}

export const CodingChallengeWorkspace: React.FC<CodingChallengeWorkspaceProps> = ({
  challenge,
  alreadySolved = false,
  xpLabel,
  lockedResult,
  onSolvedAttempt,
}) => {
  const [language, setLanguage] = useState<'python' | 'javascript'>('python');
  const [code, setCode] = useState(challenge.starterCode.python);
  const [running, setRunning] = useState(false);
  const [outcome, setOutcome] = useState<SandboxRunOutcome | null>(null);
  const [awardedXp, setAwardedXp] = useState<number>(lockedResult?.xpAwarded ?? 0);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setCode(challenge.starterCode[language]);
    setOutcome(null);
    setAwardedXp(lockedResult?.xpAwarded ?? 0);
    setShowSolution(false);
  }, [challenge, language, lockedResult]);

  const handleLanguageChange = (nextLang: 'python' | 'javascript') => {
    setLanguage(nextLang);
    setCode(challenge.starterCode[nextLang]);
    setOutcome(null);
  };

  const handleReset = () => {
    setCode(challenge.starterCode[language]);
    setOutcome(null);
  };

  const handleRunTests = async () => {
    setRunning(true);
    try {
      const result = await runInBrowserSandbox({
        language,
        code,
        functionName: challenge.functionName,
        testCases: challenge.testCases,
      });
      setOutcome(result);

      if (!lockedResult) {
        const res = onSolvedAttempt({
          solved: result.success,
          language,
        });
        if (res && typeof res.xpAwarded === 'number' && res.xpAwarded > 0) {
          setAwardedXp(res.xpAwarded);
        }
      }
    } finally {
      setRunning(false);
    }
  };

  const diffBadgeClass =
    challenge.difficulty === 'Beginner'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
      : challenge.difficulty === 'Intermediate'
        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
        : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800';

  const passedCount = outcome?.testOutcomes?.filter((t) => t.passed).length ?? 0;
  const totalCount = outcome?.testOutcomes?.length ?? challenge.testCases.length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left: Problem Statement */}
      <div className="xl:col-span-5 arena-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)]">
              {challenge.category}
            </span>
            <span className={`px-2.5 py-0.5 rounded font-medium border ${diffBadgeClass}`}>
              {challenge.difficulty}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            {(alreadySolved || lockedResult?.isCorrect) && (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Solved
              </span>
            )}
            <span className="font-mono font-medium text-[var(--text-tertiary)]">
              {xpLabel ?? `+${challenge.xpReward} XP`}
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-bold text-[var(--text-primary)]">{challenge.title}</h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {challenge.description}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            Examples
          </p>
          {challenge.examples.map((ex, i) => (
            <div
              key={i}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 font-mono text-xs space-y-1"
            >
              <div>
                <span className="text-[var(--text-tertiary)]">Input: </span>
                <span className="text-[var(--text-primary)]">{ex.input}</span>
              </div>
              <div>
                <span className="text-[var(--text-tertiary)]">Output: </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {ex.output}
                </span>
              </div>
              {ex.explanation && (
                <p className="font-sans text-[11px] text-[var(--text-secondary)] pt-0.5">
                  {ex.explanation}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            Constraints
          </p>
          <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--text-secondary)]">
            {challenge.constraints.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </div>

        <div className="pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={() => setShowSolution((s) => !s)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
          >
            {showSolution ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                Hide Reference Solution
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                View Reference Solution ({language.toUpperCase()})
              </>
            )}
          </button>
          {showSolution && (
            <div className="mt-3">
              <CodeBlock
                code={challenge.referenceSolution[language]}
                language={language}
                title={`Reference Solution (${language.toUpperCase()})`}
              />
            </div>
          )}
        </div>
      </div>

      {/* Right: Code Editor & Test Runner */}
      <div className="xl:col-span-7 space-y-4">
        <div className="arena-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Code2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Code Editor
              </span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
                Browser Sandbox Ready
              </span>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value as 'python' | 'javascript')}
                aria-label="Coding challenge language"
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)]"
              >
                <option value="python">Python</option>
                <option value="javascript">JavaScript</option>
              </select>
              <button
                type="button"
                onClick={handleReset}
                className="arena-btn-secondary text-xs py-1 px-2.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>
          </div>

          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            rows={12}
            spellCheck={false}
            aria-label="Coding challenge source code"
            className="w-full rounded-md border border-slate-800 bg-[#0b1120] text-slate-100 font-mono text-[13px] leading-6 p-3.5 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-tertiary)] font-mono">
              Required function: <strong className="text-[var(--text-primary)]">{challenge.functionName}</strong>
            </span>
            <button
              type="button"
              onClick={handleRunTests}
              disabled={running || !code.trim()}
              className="arena-btn-primary"
            >
              {running ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Running Tests...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Run & Submit Tests
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output & Test Results */}
        {outcome && (
          <div className="arena-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {outcome.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                )}
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {outcome.success
                    ? `All ${totalCount} Test Cases Passed!`
                    : outcome.stderr
                      ? 'Execution Error'
                      : `${passedCount} / ${totalCount} Test Cases Passed`}
                </span>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                {awardedXp > 0 && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    +{awardedXp} XP Earned
                  </span>
                )}
                <span className="text-[var(--text-tertiary)]">{outcome.executionTimeMs} ms</span>
              </div>
            </div>

            {outcome.stderr && (
              <pre className="rounded-md border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs font-mono text-red-700 dark:text-red-300 whitespace-pre-wrap m-0">
                {outcome.stderr}
              </pre>
            )}

            {outcome.stdout && (
              <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)] mb-1 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5" />
                  Console Output
                </p>
                <pre className="text-xs font-mono text-[var(--text-primary)] whitespace-pre-wrap m-0">
                  {outcome.stdout}
                </pre>
              </div>
            )}

            {outcome.testOutcomes && (
              <div className="space-y-2">
                {outcome.testOutcomes.map((tc) => (
                  <div
                    key={tc.id}
                    className={`rounded-md border px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                      tc.passed
                        ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30'
                        : 'border-red-200 bg-red-50/60 dark:border-red-900 dark:bg-red-950/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-medium">
                      {tc.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                      )}
                      <span>
                        {tc.label}
                        {tc.isHidden ? ' (Edge Case)' : ''}
                      </span>
                    </div>

                    <div className="font-mono text-[11px] text-[var(--text-secondary)]">
                      {tc.error ? (
                        <span className="text-red-600 dark:text-red-400">{tc.error}</span>
                      ) : (
                        <span>
                          Expected: <strong>{JSON.stringify(tc.expected)}</strong> • Got:{' '}
                          <strong>{JSON.stringify(tc.actual)}</strong>
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
