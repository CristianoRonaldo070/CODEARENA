import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { Question, QuestionType } from '../../types';
import { CodeBlock } from '../common/CodeBlock';

const TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'Multiple Choice',
  predict_output: 'Predict Output',
  find_error: 'Find the Error',
  arrange_code: 'Arrange Code',
  algorithm_trace: 'Algorithm Trace',
  complexity: 'Complexity Analysis',
};

function createDeterministicScrambledOrder(length: number, seedStr: string): number[] {
  const indices = Array.from({ length }, (_, i) => i);
  if (length <= 1) return indices;
  // Deterministic rotation/swap so initial order never equals [0, 1, ..., n-1]
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) | 0;
  }
  const reversed = [...indices].reverse();
  if (length === 2) return reversed;
  const shift = (Math.abs(hash) % (length - 1)) + 1;
  const rotated = indices.map((_, idx) => indices[(idx + shift) % length]);
  return rotated.every((v, i) => v === i) ? reversed : rotated;
}

interface QuestionCardProps {
  question: Question;
  alreadySolved?: boolean;
  xpLabel?: string;
  lockedResult?: {
    isCorrect: boolean;
    xpAwarded: number;
  };
  onSubmitAnswer: (isCorrect: boolean) => { xpAwarded?: number } | void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  alreadySolved = false,
  xpLabel,
  lockedResult,
  onSubmitAnswer,
}) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [arrangedOrder, setArrangedOrder] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [awardedXp, setAwardedXp] = useState(0);

  useEffect(() => {
    setSelectedOption(null);
    setSubmitted(Boolean(lockedResult));
    setIsCorrect(lockedResult?.isCorrect ?? false);
    setAwardedXp(lockedResult?.xpAwarded ?? 0);
    if (question.type === 'arrange_code' && question.arrangeLines) {
      setArrangedOrder(
        createDeterministicScrambledOrder(question.arrangeLines.length, question.id)
      );
    } else {
      setArrangedOrder([]);
    }
  }, [question, lockedResult]);

  const moveLine = (idx: number, direction: -1 | 1) => {
    if (submitted) return;
    const target = idx + direction;
    if (target < 0 || target >= arrangedOrder.length) return;
    const next = [...arrangedOrder];
    [next[idx], next[target]] = [next[target], next[idx]];
    setArrangedOrder(next);
  };

  const handleSubmit = () => {
    if (submitted) return;
    let correct = false;
    if (question.type === 'arrange_code') {
      const expected = question.correctOrder ?? [];
      correct =
        arrangedOrder.length === expected.length &&
        arrangedOrder.every((val, i) => val === expected[i]);
    } else {
      if (selectedOption === null) return;
      correct = selectedOption === question.correctIndex;
    }

    setSubmitted(true);
    setIsCorrect(correct);
    const res = onSubmitAnswer(correct);
    if (res && typeof res.xpAwarded === 'number') {
      setAwardedXp(res.xpAwarded);
    }
  };

  const handleRetry = () => {
    if (lockedResult) return;
    setSubmitted(false);
    setIsCorrect(false);
    setSelectedOption(null);
    if (question.type === 'arrange_code' && question.arrangeLines) {
      setArrangedOrder(
        createDeterministicScrambledOrder(question.arrangeLines.length, question.id)
      );
    }
  };

  const diffBadgeClass =
    question.difficulty === 'Beginner'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
      : question.difficulty === 'Intermediate'
        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
        : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800';

  return (
    <div className="arena-card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2.5 py-0.5 rounded font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)]">
            {question.category}
          </span>
          <span className={`px-2.5 py-0.5 rounded font-medium border ${diffBadgeClass}`}>
            {question.difficulty}
          </span>
          <span className="px-2.5 py-0.5 rounded font-medium bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
            {TYPE_LABELS[question.type]}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          {alreadySolved && (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Solved
            </span>
          )}
          <span className="font-mono font-medium text-[var(--text-tertiary)]">
            {xpLabel ?? `+${question.xpReward} XP`}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-[var(--text-primary)]">{question.title}</h3>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{question.prompt}</p>
      </div>

      {question.codeSnippet && (
        <CodeBlock
          code={question.codeSnippet}
          language={question.language && question.language !== 'pseudocode' ? question.language : undefined}
          showLineNumbers={true}
        />
      )}

      {/* Option-based Question */}
      {question.type !== 'arrange_code' && question.options && (
        <div className="space-y-2.5" role="radiogroup" aria-label={question.title}>
          {question.options.map((opt, idx) => {
            const isPicked = selectedOption === idx;
            let cls =
              'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]';
            if (submitted) {
              if (idx === question.correctIndex) {
                cls = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/35';
              } else if (isPicked && idx !== question.correctIndex) {
                cls = 'border-red-500 bg-red-50/70 dark:bg-red-950/35';
              }
            } else if (isPicked) {
              cls = 'border-sky-600 ring-1 ring-sky-600 bg-sky-50/60 dark:bg-sky-950/35';
            }

            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isPicked}
                disabled={submitted}
                onClick={() => setSelectedOption(idx)}
                className={`w-full text-left px-4 py-3 rounded-md border text-sm flex items-start gap-3 transition-colors ${cls}`}
              >
                <span className="font-mono text-xs font-semibold px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)] shrink-0 mt-0.5">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-[var(--text-primary)]">{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Arrange Code Question */}
      {question.type === 'arrange_code' && question.arrangeLines && (
        <div className="space-y-2">
          <p className="text-xs text-[var(--text-tertiary)]">
            Use the arrow buttons to place these lines in the exact execution order:
          </p>
          {arrangedOrder.map((lineIdx, pos) => {
            const expectedPos = question.correctOrder?.[pos];
            const lineMatch = submitted && expectedPos === lineIdx;
            return (
              <div
                key={lineIdx}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-md border font-mono text-xs ${
                  submitted
                    ? lineMatch
                      ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/30'
                      : 'border-red-500 bg-red-50/60 dark:bg-red-950/30'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[var(--text-tertiary)] w-4">{pos + 1}.</span>
                  <span className="whitespace-pre text-[var(--text-primary)] overflow-x-auto">
                    {question.arrangeLines![lineIdx]}
                  </span>
                </div>
                {!submitted && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveLine(pos, -1)}
                      disabled={pos === 0}
                      aria-label={`Move line ${pos + 1} up`}
                      className="p-1 rounded hover:bg-[var(--bg-surface)] disabled:opacity-35"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLine(pos, 1)}
                      disabled={pos === arrangedOrder.length - 1}
                      aria-label={`Move line ${pos + 1} down`}
                      className="p-1 rounded hover:bg-[var(--bg-surface)] disabled:opacity-35"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Actions & Explanation */}
      <div className="pt-2 space-y-4">
        {!submitted ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={question.type !== 'arrange_code' && selectedOption === null}
            className="arena-btn-primary"
          >
            <Send className="w-4 h-4" />
            Submit Answer
          </button>
        ) : (
          <div
            className={`rounded-md border p-4 space-y-2 ${
              isCorrect
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/35'
                : 'border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/35'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-sm">
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-800 dark:text-emerald-300">
                      Correct Answer!
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                    <span className="text-red-800 dark:text-red-300">Incorrect Answer</span>
                  </>
                )}
              </div>
              {awardedXp > 0 && (
                <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  +{awardedXp} XP Earned
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
              {question.explanation}
            </p>
            {!isCorrect && !lockedResult && (
              <button
                type="button"
                onClick={handleRetry}
                className="arena-btn-secondary text-xs py-1.5 px-3 mt-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry Question
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
