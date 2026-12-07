import React from 'react';
import { Calendar, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import { CODING_CHALLENGES } from '../data/codingChallenges';
import { useProgress } from '../context/ProgressContext';
import { getDeterministicDailyIndex, getLocalDateKey } from '../utils/date';
import { CodingChallengeWorkspace } from '../components/practice/CodingChallengeWorkspace';

export const DailyChallengePage: React.FC = () => {
  const { progress, completeDailyChallenge } = useProgress();
  const todayKey = getLocalDateKey();
  const dailyIndex = getDeterministicDailyIndex(CODING_CHALLENGES.length, todayKey);
  const dailyChallenge = CODING_CHALLENGES[dailyIndex];
  const dailyXpReward = dailyChallenge.xpReward + 15;

  const existingCompletion = progress.dailyChallengesCompleted[todayKey];

  const recentHistory = Object.entries(progress.dailyChallengesCompleted)
    .sort((a, b) => b[0].localeCompare(a[0]))
    .slice(0, 7);

  return (
    <div className="space-y-6">
      <header className="arena-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <Calendar className="w-4 h-4" />
            <span>Daily Coding Challenge • {todayKey}</span>
          </div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">
            Today’s Deterministic Coding Problem
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Solve one real coding challenge per day in Python or JavaScript for a +15 XP daily bonus. XP is awarded once per day.
          </p>
        </div>

        <div className="shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
              existingCompletion?.isCorrect
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {existingCompletion ? 'Completed Today' : `+${dailyXpReward} XP Reward`}
          </span>
        </div>
      </header>

      <CodingChallengeWorkspace
        challenge={dailyChallenge}
        alreadySolved={Boolean(existingCompletion?.isCorrect)}
        xpLabel={`+${dailyXpReward} XP (incl. +15 Daily Bonus)`}
        lockedResult={
          existingCompletion
            ? {
                isCorrect: existingCompletion.isCorrect,
                xpAwarded: existingCompletion.xpAwarded,
              }
            : undefined
        }
        onSolvedAttempt={({ solved }) => {
          if (!solved) return { xpAwarded: 0 };
          return completeDailyChallenge({
            dateKey: todayKey,
            questionId: dailyChallenge.id,
            title: dailyChallenge.title,
            isCorrect: true,
            xpReward: dailyXpReward,
          });
        }}
      />

      {/* Daily Challenge History */}
      <section className="arena-card p-5 space-y-3">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">
          Recent Daily Challenge Log
        </h3>
        {recentHistory.length === 0 ? (
          <p className="text-xs text-[var(--text-secondary)]">
            Pass all test cases on today’s coding challenge above to start your Daily Challenge log.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {recentHistory.map(([date, record]) => {
              const ch = CODING_CHALLENGES.find((item) => item.id === record.questionId);
              return (
                <li key={date} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {record.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    )}
                    <span className="font-mono text-[var(--text-tertiary)] shrink-0">{date}</span>
                    <span className="font-medium text-[var(--text-primary)] truncate">
                      {ch?.title ?? record.questionId}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    +{record.xpAwarded} XP
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
