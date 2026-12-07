import React, { useEffect, useMemo, useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import {
  generateSortingSteps,
  SORTING_ALGORITHMS,
  SortingAlgorithmId,
} from '../../algorithms/sorting';
import { useProgress } from '../../context/ProgressContext';

const DEFAULT_ARRAY = [38, 19, 64, 12, 47, 29, 73, 15, 52];

function parseArrayInput(text: string): { valid: boolean; values?: number[]; error?: string } {
  const parts = text
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length < 2 || parts.length > 18) {
    return { valid: false, error: 'Enter between 2 and 18 numbers separated by commas.' };
  }
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n) || n < 1 || n > 100)) {
    return { valid: false, error: 'All numbers must be valid integers/decimals between 1 and 100.' };
  }
  return { valid: true, values: nums.map((n) => Math.round(n)) };
}

function generateRandomArray(size = 9): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 85) + 10);
}

const STATE_BAR_CLASSES: Record<string, string> = {
  default: 'bg-navy-800 dark:bg-slate-600',
  comparing: 'bg-sky-500 dark:bg-sky-400',
  swapping: 'bg-amber-500 dark:bg-amber-400',
  pivot: 'bg-indigo-600 dark:bg-indigo-400',
  sorted: 'bg-emerald-600 dark:bg-emerald-500',
};

export const SortingVisualizer: React.FC<{ initialAlgorithm?: SortingAlgorithmId }> = ({
  initialAlgorithm = 'bubble',
}) => {
  const { recordVisualLabVisit } = useProgress();
  const [algorithm, setAlgorithm] = useState<SortingAlgorithmId>(initialAlgorithm);
  const [baseArray, setBaseArray] = useState<number[]>(DEFAULT_ARRAY);
  const [customInput, setCustomInput] = useState(DEFAULT_ARRAY.join(', '));
  const [inputError, setInputError] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(450);

  useEffect(() => {
    setAlgorithm(initialAlgorithm);
  }, [initialAlgorithm]);

  const meta = SORTING_ALGORITHMS[algorithm];
  const steps = useMemo(
    () => generateSortingSteps(algorithm, baseArray),
    [algorithm, baseArray]
  );

  const safeStepIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentStep = steps[safeStepIndex];
  const maxValue = Math.max(...currentStep.array, 10);

  useEffect(() => {
    recordVisualLabVisit('sortingAlgorithms', algorithm, meta.name);
  }, [algorithm, meta.name, recordVisualLabVisit]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeStepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeStepIndex, steps.length, speedMs]);

  const handleAlgorithmChange = (nextAlgo: SortingAlgorithmId) => {
    setIsPlaying(false);
    setAlgorithm(nextAlgo);
    setStepIndex(0);
  };

  const handleRandomize = () => {
    setIsPlaying(false);
    const next = generateRandomArray(9);
    setBaseArray(next);
    setCustomInput(next.join(', '));
    setInputError(null);
    setStepIndex(0);
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseArrayInput(customInput);
    if (!parsed.valid || !parsed.values) {
      setInputError(parsed.error ?? 'Invalid input');
      return;
    }
    setIsPlaying(false);
    setInputError(null);
    setBaseArray(parsed.values);
    setStepIndex(0);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  return (
    <div className="space-y-5">
      {/* Algorithm Selector */}
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(SORTING_ALGORITHMS) as SortingAlgorithmId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => handleAlgorithmChange(id)}
            className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium border transition-colors ${
              algorithm === id
                ? 'bg-navy-900 text-white border-navy-900 dark:bg-sky-600 dark:border-sky-600'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {SORTING_ALGORITHMS[id].name}
          </button>
        ))}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Left/Center Visualization + Controls */}
        <div className="xl:col-span-2 space-y-4">
          {/* Controls Bar */}
          <div className="arena-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (safeStepIndex >= steps.length - 1) {
                      setStepIndex(0);
                    }
                    setIsPlaying((p) => !p);
                  }}
                  className="arena-btn-primary text-xs py-1.5 px-3"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      Play
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((p) => Math.max(0, p - 1));
                  }}
                  disabled={safeStepIndex === 0}
                  aria-label="Previous step"
                  className="arena-btn-secondary text-xs py-1.5 px-2.5"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex((p) => Math.min(steps.length - 1, p + 1));
                  }}
                  disabled={safeStepIndex >= steps.length - 1}
                  aria-label="Next step"
                  className="arena-btn-secondary text-xs py-1.5 px-2.5"
                >
                  Next
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="arena-btn-secondary text-xs py-1.5 px-2.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRandomize}
                  className="arena-btn-secondary text-xs py-1.5 px-2.5"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Random
                </button>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="sort-speed"
                  className="text-xs font-medium text-[var(--text-secondary)]"
                >
                  Speed
                </label>
                <input
                  id="sort-speed"
                  type="range"
                  min={100}
                  max={1000}
                  step={50}
                  value={1100 - speedMs}
                  onChange={(e) => setSpeedMs(1100 - Number(e.target.value))}
                  className="w-24 accent-sky-600"
                />
              </div>
            </div>

            <form onSubmit={handleApplyCustom} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Custom array e.g. 38, 19, 64, 12, 47"
                aria-label="Custom array numbers"
                className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button type="submit" className="arena-btn-secondary text-xs py-1.5 px-3 shrink-0">
                Apply Array
              </button>
            </form>
            {inputError && <p className="text-xs text-red-600 dark:text-red-400">{inputError}</p>}
          </div>

          {/* Bar Canvas */}
          <div className="arena-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-navy-800 dark:bg-slate-600" />
                  Default
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" />
                  Comparing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                  Swapping / Writing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-indigo-600" />
                  Pivot / Key
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" />
                  Sorted
                </span>
              </div>
              <span className="font-mono text-[var(--text-tertiary)] tabular-nums">
                Step {safeStepIndex + 1} / {steps.length}
              </span>
            </div>

            <div className="h-64 flex items-end justify-center gap-1.5 sm:gap-2.5 px-2 pt-6 pb-2 border-b border-[var(--border-subtle)]">
              {currentStep.array.map((val, idx) => {
                const heightPct = Math.max(12, Math.round((val / maxValue) * 100));
                const stateClass =
                  STATE_BAR_CLASSES[currentStep.states[idx]] ?? STATE_BAR_CLASSES.default;

                return (
                  <div
                    key={idx}
                    className="flex-1 max-w-[52px] h-full flex flex-col items-center justify-end gap-1.5"
                  >
                    <span className="text-[11px] font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {val}
                    </span>
                    <div
                      className={`w-full rounded-t-md transition-all duration-200 ${stateClass}`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
                      {idx}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Step Explanation & Counters */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {currentStep.description}
              </p>
              <div className="flex items-center gap-3 shrink-0 text-xs font-mono tabular-nums">
                <span className="px-2.5 py-1 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  Comparisons: <strong>{currentStep.comparisons}</strong>
                </span>
                <span className="px-2.5 py-1 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                  Swaps/Writes: <strong>{currentStep.swaps}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side Panel: Pseudocode & Complexity */}
        <div className="space-y-4">
          <div className="arena-card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {meta.name} Pseudocode
            </h3>
            <div className="rounded-md bg-[#0b1120] border border-slate-800 p-2.5 font-mono text-xs space-y-1 overflow-x-auto">
              {meta.pseudocode.map((line, idx) => {
                const isActive = currentStep.activeLine === idx;
                return (
                  <div
                    key={idx}
                    className={`px-2 py-1 rounded whitespace-pre transition-colors ${
                      isActive
                        ? 'bg-sky-500/25 text-sky-200 border-l-2 border-sky-400'
                        : 'text-slate-300'
                    }`}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="arena-card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Complexity & Notes
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {meta.description}
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
              <div className="rounded bg-[var(--bg-elevated)] p-2.5">
                <span className="text-[var(--text-tertiary)] block">Best Time</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {meta.timeBest}
                </span>
              </div>
              <div className="rounded bg-[var(--bg-elevated)] p-2.5">
                <span className="text-[var(--text-tertiary)] block">Average Time</span>
                <span className="font-mono font-semibold text-[var(--text-primary)]">
                  {meta.timeAverage}
                </span>
              </div>
              <div className="rounded bg-[var(--bg-elevated)] p-2.5">
                <span className="text-[var(--text-tertiary)] block">Worst Time</span>
                <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                  {meta.timeWorst}
                </span>
              </div>
              <div className="rounded bg-[var(--bg-elevated)] p-2.5">
                <span className="text-[var(--text-tertiary)] block">Aux Space</span>
                <span className="font-mono font-semibold text-sky-600 dark:text-sky-400">
                  {meta.spaceComplexity}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
