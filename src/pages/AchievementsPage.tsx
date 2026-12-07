import React, { useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Flame,
  GraduationCap,
  Lock,
  Network,
  Shield,
  Target,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS, RANKS } from '../data/gamification';
import { useProgress } from '../context/ProgressContext';
import { formatShortMonthDay, getLocalDateKey } from '../utils/date';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Award,
  Flame,
  Zap,
  BarChart3,
  Network,
  Target,
  GraduationCap,
};

export const AchievementsPage: React.FC = () => {
  const { progress, rankInfo } = useProgress();
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const unlockedCount = Object.keys(progress.unlockedAchievements).length;

  const filteredAchievements = ACHIEVEMENTS.filter((ach) => {
    const isUnlocked = Boolean(progress.unlockedAchievements[ach.id]);
    if (filter === 'unlocked') return isUnlocked;
    if (filter === 'locked') return !isUnlocked;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Current Rank Banner */}
      <section className="arena-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              Current Standing
            </span>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-[var(--text-primary)]">
                {rankInfo.current.name}
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${rankInfo.current.colorClass}`}>
                {progress.xp} XP
              </span>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              {rankInfo.current.description}
            </p>
          </div>

          <div className="w-full md:w-72 space-y-2 shrink-0">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">
                {rankInfo.next ? `Next: ${rankInfo.next.name}` : 'Maximum Rank Reached'}
              </span>
              <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                {rankInfo.progressPercent}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-300"
                style={{ width: `${rankInfo.progressPercent}%` }}
              />
            </div>
            <p className="text-xs text-[var(--text-tertiary)]">
              {rankInfo.next
                ? `${rankInfo.xpToNext} more XP required (${rankInfo.next.minXp} XP total)`
                : 'You have reached the highest tier in CODEARENA.'}
            </p>
          </div>
        </div>
      </section>

      {/* Rank Progression Ladder */}
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">Rank Progression</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {RANKS.map((rank, index) => {
            const isUnlocked = progress.xp >= rank.minXp;
            const isCurrent = rankInfo.current.id === rank.id;

            return (
              <div
                key={rank.id}
                className={`arena-card p-4 space-y-2 transition-colors ${
                  isCurrent ? 'ring-2 ring-sky-600 dark:ring-sky-400' : ''
                } ${!isUnlocked ? 'opacity-75' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-7 h-7 rounded-md flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: rank.accentHex }}
                    >
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{rank.name}</p>
                      <p className="text-[11px] font-mono text-[var(--text-tertiary)]">
                        {rank.minXp} XP
                      </p>
                    </div>
                  </div>
                  {isCurrent ? (
                    <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                      Current
                    </span>
                  ) : isUnlocked ? (
                    <Shield className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Lock className="w-4 h-4 text-[var(--text-tertiary)]" />
                  )}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">{rank.unlockCondition}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Achievements ({unlockedCount}/{ACHIEVEMENTS.length})
            </h3>
            <p className="text-xs text-[var(--text-tertiary)]">
              Earned automatically from verified learning milestones without duplicate rewards.
            </p>
          </div>

          <div className="inline-flex rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-0.5 text-xs">
            {(['all', 'unlocked', 'locked'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 rounded capitalize font-medium transition-colors ${
                  filter === tab
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredAchievements.map((ach) => {
            const unlockedAt = progress.unlockedAchievements[ach.id];
            const isUnlocked = Boolean(unlockedAt);
            const Icon = ICON_MAP[ach.iconName] ?? Award;

            return (
              <div
                key={ach.id}
                className={`arena-card p-4 flex items-start gap-3.5 ${
                  isUnlocked ? 'border-emerald-200 dark:border-emerald-900/70' : 'opacity-80'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 border ${
                    isUnlocked
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-tertiary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {isUnlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                      {ach.title}
                    </h4>
                    <span className="font-mono text-xs font-semibold text-sky-600 dark:text-sky-400 shrink-0">
                      +{ach.xpBonus} XP
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{ach.description}</p>
                  <p className="text-[11px] text-[var(--text-tertiary)]">
                    {isUnlocked
                      ? `Unlocked ${formatShortMonthDay(getLocalDateKey(new Date(unlockedAt)))}`
                      : 'Locked'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
