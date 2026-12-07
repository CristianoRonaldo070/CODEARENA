import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Code2,
  Filter,
  HelpCircle,
  RotateCcw,
  Swords,
} from 'lucide-react';
import { PRACTICE_QUESTIONS } from '../data/questions';
import { CODING_CHALLENGES } from '../data/codingChallenges';
import { Difficulty, QuestionCategory } from '../types';
import { useProgress } from '../context/ProgressContext';
import { QuestionCard } from '../components/practice/QuestionCard';
import { CodingChallengeWorkspace } from '../components/practice/CodingChallengeWorkspace';

const CATEGORIES: ('All' | QuestionCategory)[] = [
  'All',
  'Arrays',
  'Strings',
  'Loops',
  'Functions',
  'OOP',
  'Searching',
  'Sorting',
  'Stack',
  'Queue',
  'Linked Lists',
  'Trees',
  'Graphs',
];

const DIFFICULTIES: ('All' | Difficulty)[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export const PracticeArenaPage: React.FC = () => {
  const { progress, recordQuestionAttempt, recordCodingAttempt } = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') as QuestionCategory | null;
  const tabParam = searchParams.get('mode');

  const [mode, setMode] = useState<'coding' | 'drills'>(
    tabParam === 'drills' ? 'drills' : 'coding'
  );
  const [categoryFilter, setCategoryFilter] = useState<'All' | QuestionCategory>(
    initialCat && CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [incorrectOnly, setIncorrectOnly] = useState(false);

  const [codingIndex, setCodingIndex] = useState(0);
  const [drillIndex, setDrillIndex] = useState(0);

  const filteredCoding = useMemo(() => {
    return CODING_CHALLENGES.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (difficultyFilter !== 'All' && c.difficulty !== difficultyFilter) return false;
      if (incorrectOnly) {
        const rec = progress.codingAttempts?.[c.id];
        if (!rec || rec.solved) return false;
      }
      return true;
    });
  }, [categoryFilter, difficultyFilter, incorrectOnly, progress.codingAttempts]);

  const filteredDrills = useMemo(() => {
    return PRACTICE_QUESTIONS.filter((q) => {
      if (categoryFilter !== 'All' && q.category !== categoryFilter) return false;
      if (difficultyFilter !== 'All' && q.difficulty !== difficultyFilter) return false;
      if (incorrectOnly) {
        const record = progress.questionAttempts[q.id];
        if (!record || record.lastAttemptCorrect) return false;
      }
      return true;
    });
  }, [categoryFilter, difficultyFilter, incorrectOnly, progress.questionAttempts]);

  const safeCodingIndex = Math.min(codingIndex, Math.max(0, filteredCoding.length - 1));
  const activeChallenge = filteredCoding[safeCodingIndex];

  const safeDrillIndex = Math.min(drillIndex, Math.max(0, filteredDrills.length - 1));
  const activeDrill = filteredDrills[safeDrillIndex];

  const solvedCodingCount = Object.values(progress.codingAttempts ?? {}).filter(
    (c) => c.solved
  ).length;
  const solvedDrillsCount = Object.values(progress.questionAttempts).filter(
    (r) => r.correctCount > 0
  ).length;

  const totalAttempts = Object.values(progress.questionAttempts).reduce(
    (s, r) => s + r.attempts,
    0
  );
  const totalCorrect = Object.values(progress.questionAttempts).reduce(
    (s, r) => s + r.correctCount,
    0
  );
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  const handleModeSwitch = (nextMode: 'coding' | 'drills') => {
    setMode(nextMode);
    setSearchParams(nextMode === 'drills' ? { mode: 'drills' } : {});
  };

  return (
    <div className="space-y-6">
      {/* Header & Mode Tabs */}
      <section className="arena-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <Swords className="w-4 h-4" />
            <span>
              {CODING_CHALLENGES.length} Coding Challenges • {PRACTICE_QUESTIONS.length} Concept Drills
            </span>
          </div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Practice Arena</h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Write, run, and verify real code against automated test cases—or sharpen fundamentals with concept drills.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-1 text-xs">
            <button
              type="button"
              onClick={() => handleModeSwitch('coding')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors ${
                mode === 'coding'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Coding Challenges ({solvedCodingCount}/{CODING_CHALLENGES.length})
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('drills')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded font-medium transition-colors ${
                mode === 'drills'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Concept Drills ({solvedDrillsCount}/{PRACTICE_QUESTIONS.length})
            </button>
          </div>

          <div className="px-3 py-1.5 rounded-md bg-[var(--bg-elevated)] text-xs">
            <span className="text-[var(--text-tertiary)]">Drill Accuracy: </span>
            <strong className="font-mono text-emerald-600 dark:text-emerald-400">
              {accuracy !== null ? `${accuracy}%` : '—'}
            </strong>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="arena-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] mr-1">
              <Filter className="w-3.5 h-3.5" />
              Filters:
            </span>
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as 'All' | QuestionCategory);
                setCodingIndex(0);
                setDrillIndex(0);
              }}
              aria-label="Filter by category"
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>

            <select
              value={difficultyFilter}
              onChange={(e) => {
                setDifficultyFilter(e.target.value as 'All' | Difficulty);
                setCodingIndex(0);
                setDrillIndex(0);
              }}
              aria-label="Filter by difficulty"
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)]"
            >
              {DIFFICULTIES.map((diff) => (
                <option key={diff} value={diff}>
                  {diff === 'All' ? 'All Difficulties' : diff}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={incorrectOnly}
                onChange={(e) => {
                  setIncorrectOnly(e.target.checked);
                  setCodingIndex(0);
                  setDrillIndex(0);
                }}
                className="accent-sky-600"
              />
              Retry Unsolved Only
            </label>
          </div>

          <span className="text-xs font-mono text-[var(--text-tertiary)] tabular-nums">
            Showing {mode === 'coding' ? filteredCoding.length : filteredDrills.length} item(s)
          </span>
        </div>
      </section>

      {/* CODING MODE (PRIMARY) */}
      {mode === 'coding' && (
        <>
          {!activeChallenge ? (
            <div className="arena-card p-8 text-center space-y-3">
              <p className="text-base font-semibold text-[var(--text-primary)]">
                No coding challenges match your filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('All');
                  setDifficultyFilter('All');
                  setIncorrectOnly(false);
                  setCodingIndex(0);
                }}
                className="arena-btn-secondary"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Quick problem selector strip */}
              <div className="flex flex-wrap items-center gap-1.5">
                {filteredCoding.map((ch, idx) => {
                  const isSolved = Boolean(progress.codingAttempts?.[ch.id]?.solved);
                  const isCurrent = idx === safeCodingIndex;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setCodingIndex(idx)}
                      className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                        isCurrent
                          ? 'bg-navy-900 text-white border-navy-900 dark:bg-sky-600 dark:border-sky-600'
                          : isSolved
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                            : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      {idx + 1}. {ch.title}
                    </button>
                  );
                })}
              </div>

              <CodingChallengeWorkspace
                challenge={activeChallenge}
                alreadySolved={Boolean(progress.codingAttempts?.[activeChallenge.id]?.solved)}
                onSolvedAttempt={({ solved, language }) =>
                  recordCodingAttempt({
                    challengeId: activeChallenge.id,
                    title: activeChallenge.title,
                    category: activeChallenge.category,
                    difficulty: activeChallenge.difficulty,
                    language,
                    solved,
                    xpReward: activeChallenge.xpReward,
                  })
                }
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setCodingIndex((i) => Math.max(0, i - 1))}
                  disabled={safeCodingIndex === 0}
                  className="arena-btn-secondary"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Problem
                </button>
                <span className="text-xs font-mono text-[var(--text-tertiary)] tabular-nums">
                  Problem {safeCodingIndex + 1} of {filteredCoding.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setCodingIndex((i) => Math.min(filteredCoding.length - 1, i + 1))
                  }
                  disabled={safeCodingIndex >= filteredCoding.length - 1}
                  className="arena-btn-secondary"
                >
                  Next Problem
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* CONCEPT DRILLS MODE */}
      {mode === 'drills' && (
        <>
          {!activeDrill ? (
            <div className="arena-card p-8 text-center space-y-3">
              <p className="text-base font-semibold text-[var(--text-primary)]">
                No concept drills match the selected filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('All');
                  setDifficultyFilter('All');
                  setIncorrectOnly(false);
                  setDrillIndex(0);
                }}
                className="arena-btn-secondary"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <QuestionCard
                question={activeDrill}
                alreadySolved={(progress.questionAttempts[activeDrill.id]?.correctCount ?? 0) > 0}
                onSubmitAnswer={(isCorrect) =>
                  recordQuestionAttempt({
                    questionId: activeDrill.id,
                    title: activeDrill.title,
                    category: activeDrill.category,
                    difficulty: activeDrill.difficulty,
                    isCorrect,
                    xpReward: activeDrill.xpReward,
                  })
                }
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setDrillIndex((i) => Math.max(0, i - 1))}
                  disabled={safeDrillIndex === 0}
                  className="arena-btn-secondary"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous Question
                </button>

                <span className="text-xs font-mono text-[var(--text-tertiary)] tabular-nums">
                  Question {safeDrillIndex + 1} of {filteredDrills.length}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setDrillIndex((i) => Math.min(filteredDrills.length - 1, i + 1))
                  }
                  disabled={safeDrillIndex >= filteredDrills.length - 1}
                  className="arena-btn-secondary"
                >
                  Next Question
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
