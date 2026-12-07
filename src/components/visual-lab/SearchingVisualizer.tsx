import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  XCircle,
} from 'lucide-react';
import {
  generateSearchingSteps,
  SEARCHING_ALGORITHMS,
  SearchingAlgorithmId,
} from '../../algorithms/searching';
import { useProgress } from '../../context/ProgressContext';

const DEFAULT_SEARCH_ARR = [5, 11, 17, 23, 31, 39, 44, 58, 67, 74];

export const SearchingVisualizer: React.FC<{ initialAlgorithm?: SearchingAlgorithmId }> = ({
  initialAlgorithm = 'binary',
}) => {
  const { recordVisualLabVisit } = useProgress();
  const [algorithm, setAlgorithm] = useState<SearchingAlgorithmId>(initialAlgorithm);
  const [baseArray, setBaseArray] = useState<number[]>(DEFAULT_SEARCH_ARR);
  const [arrayInput, setArrayInput] = useState(DEFAULT_SEARCH_ARR.join(', '));
  const [target, setTarget] = useState(39);
  const [targetInput, setTargetInput] = useState('39');
  const [error, setError] = useState<string | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(600);

  useEffect(() => {
    setAlgorithm(initialAlgorithm);
  }, [initialAlgorithm]);

  const meta = SEARCHING_ALGORITHMS[algorithm];
  const steps = useMemo(
    () => generateSearchingSteps(algorithm, baseArray, target),
    [algorithm, baseArray, target]
  );

  const safeIdx = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentStep = steps[safeIdx];

  useEffect(() => {
    recordVisualLabVisit('searchingAlgorithms', algorithm, meta.name);
  }, [algorithm, meta.name, recordVisualLabVisit]);

  useEffect(() => {
    if (!isPlaying) return;
    if (safeIdx >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((p) => Math.min(p + 1, steps.length - 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, safeIdx, steps.length, speedMs]);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = arrayInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length < 2 || parts.length > 15) {
      setError('Enter 2 to 15 numbers separated by commas.');
      return;
    }
    const nums = parts.map(Number);
    const parsedTarget = Number(targetInput.trim());
    if (nums.some((n) => !Number.isFinite(n)) || !Number.isFinite(parsedTarget)) {
      setError('All array items and the target must be valid numbers.');
      return;
    }
    setError(null);
    setIsPlaying(false);
    setBaseArray(nums.map((n) => Math.round(n)));
    setTarget(Math.round(parsedTarget));
    setStepIndex(0);
  };

  const handleRandom = () => {
    setIsPlaying(false);
    setError(null);
    const arr = Array.from({ length: 10 }, () => Math.floor(Math.random() * 90) + 5);
    const pickTarget =
      Math.random() < 0.75
        ? arr[Math.floor(Math.random() * arr.length)]
        : Math.floor(Math.random() * 90) + 5;
    setBaseArray(arr);
    setArrayInput(arr.join(', '));
    setTarget(pickTarget);
    setTargetInput(String(pickTarget));
    setStepIndex(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {(Object.keys(SEARCHING_ALGORITHMS) as SearchingAlgorithmId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setAlgorithm(id);
              setStepIndex(0);
            }}
            className={`px-3.5 py-1.5 rounded-md text-xs sm:text-sm font-medium border transition-colors ${
              algorithm === id
                ? 'bg-navy-900 text-white border-navy-900 dark:bg-sky-600 dark:border-sky-600'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]'
            }`}
          >
            {SEARCHING_ALGORITHMS[id].name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-4">
          {/* Controls */}
          <div className="arena-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (safeIdx >= steps.length - 1) setStepIndex(0);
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
                  disabled={safeIdx === 0}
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
                  disabled={safeIdx >= steps.length - 1}
                  className="arena-btn-secondary text-xs py-1.5 px-2.5"
                >
                  Next
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setStepIndex(0);
                  }}
                  className="arena-btn-secondary text-xs py-1.5 px-2.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRandom}
                  className="arena-btn-secondary text-xs py-1.5 px-2.5"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Random
                </button>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="search-speed"
                  className="text-xs font-medium text-[var(--text-secondary)]"
                >
                  Speed
                </label>
                <input
                  id="search-speed"
                  type="range"
                  min={150}
                  max={1100}
                  step={50}
                  value={1250 - speedMs}
                  onChange={(e) => setSpeedMs(1250 - Number(e.target.value))}
                  className="w-24 accent-sky-600"
                />
              </div>
            </div>

            <form onSubmit={handleApply} className="grid grid-cols-1 sm:grid-cols-6 gap-2">
              <input
                type="text"
                value={arrayInput}
                onChange={(e) => setArrayInput(e.target.value)}
                aria-label="Search array values"
                placeholder="Comma-separated numbers"
                className="sm:col-span-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <input
                type="number"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                aria-label="Search target value"
                placeholder="Target"
                className="sm:col-span-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button type="submit" className="arena-btn-secondary text-xs py-1.5 px-3 sm:col-span-1">
                Apply
              </button>
            </form>
            {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
            {meta.requiresSorted && (
              <p className="text-[11px] text-[var(--text-tertiary)]">
                Note: Binary Search automatically sorts a copy of your input array before searching.
              </p>
            )}
          </div>

          {/* Search Boxes */}
          <div className="arena-card p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-medium text-[var(--text-secondary)]">
                  Target:{' '}
                  <strong className="font-mono text-sky-600 dark:text-sky-400 text-sm">
                    {target}
                  </strong>
                </span>
                <span className="font-mono text-[var(--text-tertiary)]">
                  Comparisons: <strong>{currentStep.comparisons}</strong>
                </span>
              </div>
              <span className="font-mono text-[var(--text-tertiary)] tabular-nums">
                Step {safeIdx + 1} / {steps.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 py-4">
              {currentStep.array.map((val, idx) => {
                const state = currentStep.states[idx];
                const isLow = currentStep.low === idx;
                const isMid = currentStep.mid === idx;
                const isHigh = currentStep.high === idx;

                let boxClass =
                  'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]';
                if (state === 'in_range') {
                  boxClass =
                    'border-sky-300 bg-sky-50/70 text-sky-900 dark:border-sky-700 dark:bg-sky-950/40 dark:text-sky-100';
                } else if (state === 'checking') {
                  boxClass =
                    'border-amber-500 bg-amber-100 text-amber-950 ring-2 ring-amber-400 dark:bg-amber-900/60 dark:text-amber-100';
                } else if (state === 'found') {
                  boxClass =
                    'border-emerald-600 bg-emerald-100 text-emerald-950 ring-2 ring-emerald-500 dark:bg-emerald-900/60 dark:text-emerald-100';
                } else if (state === 'eliminated') {
                  boxClass =
                    'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-tertiary)] opacity-50';
                }

                return (
                  <div key={idx} className="flex flex-col items-center gap-1 min-w-[46px]">
                    <div className="h-4 text-[10px] font-mono font-semibold text-sky-600 dark:text-sky-400">
                      {[isLow ? 'L' : '', isMid ? 'M' : '', isHigh ? 'H' : '']
                        .filter(Boolean)
                        .join('/')}
                    </div>
                    <div
                      className={`w-12 h-12 rounded-md border flex items-center justify-center font-mono text-sm font-bold transition-all ${boxClass}`}
                    >
                      {val}
                    </div>
                    <span className="text-[10px] font-mono text-[var(--text-tertiary)]">
                      [{idx}]
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {currentStep.description}
              </p>
              {currentStep.done && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${
                    currentStep.foundIndex !== null
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300'
                  }`}
                >
                  {currentStep.foundIndex !== null ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Found at [{currentStep.foundIndex}]
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3.5 h-3.5" />
                      Not Found
                    </>
                  )}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Side Info */}
        <div className="space-y-4">
          <div className="arena-card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              {meta.name} Pseudocode
            </h3>
            <div className="rounded-md bg-[#0b1120] border border-slate-800 p-2.5 font-mono text-xs space-y-1">
              {meta.pseudocode.map((line, idx) => (
                <div
                  key={idx}
                  className={`px-2 py-1 rounded whitespace-pre ${
                    currentStep.activeLine === idx
                      ? 'bg-sky-500/25 text-sky-200 border-l-2 border-sky-400'
                      : 'text-slate-300'
                  }`}
                >
                  {line}
                </div>
              ))}
            </div>
          </div>

          <div className="arena-card p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">Complexity</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {meta.description}
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded bg-[var(--bg-elevated)] p-2.5">
                <span className="text-[var(--text-tertiary)] block">Best</span>
                <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  {meta.timeBest}
                </span>
              </div>
              <div className="rounded bg-[var(--bg-elevated)] p-2.5">
                <span className="text-[var(--text-tertiary)] block">Worst</span>
                <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                  {meta.timeWorst}
                </span>
              </div>
              <div className="rounded bg-[var(--bg-elevated)] p-2.5">
                <span className="text-[var(--text-tertiary)] block">Space</span>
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
