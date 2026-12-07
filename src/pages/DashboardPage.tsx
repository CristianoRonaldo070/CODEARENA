import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Flame,
  FlaskConical,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useProgress } from '../context/ProgressContext';
import { ALL_LESSONS, getLessonById, getLessonsForLanguage } from '../data/learningPaths';
import { CODING_CHALLENGES } from '../data/codingChallenges';
import {
  formatRelativeTime,
  formatShortWeekday,
  getDeterministicDailyIndex,
  getLocalDateKey,
  getRecentDateKeys,
} from '../utils/date';

export const DashboardPage: React.FC = () => {
  const { progress, rankInfo, currentStreak } = useProgress();

  const todayKey = getLocalDateKey();
  const dailyIndex = getDeterministicDailyIndex(CODING_CHALLENGES.length, todayKey);
  const dailyChallenge = CODING_CHALLENGES[dailyIndex];
  const dailyCompleted = progress.dailyChallengesCompleted[todayKey];

  const attemptList = Object.values(progress.questionAttempts);
  const codingSolved = Object.values(progress.codingAttempts ?? {}).filter((c) => c.solved).length;
  const totalAttempts = attemptList.reduce((sum, item) => sum + item.attempts, 0);
  const totalCorrect = attemptList.reduce((sum, item) => sum + item.correctCount, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  const continueLesson = useMemo(() => {
    if (progress.lastAccessedLessonId) {
      const found = getLessonById(progress.lastAccessedLessonId);
      if (found && !progress.completedLessons.includes(found.id)) {
        return found;
      }
    }
    const defaultLangLessons = getLessonsForLanguage(progress.settings.defaultLanguage);
    const nextInDefault = defaultLangLessons.find(
      (l) => !progress.completedLessons.includes(l.id)
    );
    if (nextInDefault) return nextInDefault;
    return ALL_LESSONS.find((l) => !progress.completedLessons.includes(l.id)) ?? ALL_LESSONS[0];
  }, [progress.completedLessons, progress.lastAccessedLessonId, progress.settings.defaultLanguage]);

  const weeklyChartData = useMemo(() => {
    const keys = getRecentDateKeys(7);
    return keys.map((key) => {
      const dayEvents = progress.activityLog.filter((e) => e.dateKey === key);
      const xp = dayEvents.reduce((sum, e) => sum + e.xpDelta, 0);
      return {
        day: formatShortWeekday(key),
        dateKey: key,
        xp,
        actions: dayEvents.length,
      };
    });
  }, [progress.activityLog]);

  const hasWeeklyData = weeklyChartData.some((d) => d.actions > 0 || d.xp > 0);
  const recentEvents = progress.activityLog.slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Welcome & Continue Banner */}
      <section className="arena-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Learn. Visualize. Practice. Master.</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {progress.xp === 0
              ? `Welcome to CODEARENA, ${progress.settings.learnerName}`
              : `Welcome back, ${progress.settings.learnerName}`}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {progress.completedLessons.length === 0
              ? 'Start with your first structured lesson, step through an algorithm in Visual Lab, or test your instincts in Practice Arena.'
              : `You have completed ${progress.completedLessons.length} of ${ALL_LESSONS.length} interactive lessons and hold the ${rankInfo.current.name} rank.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to={`/learn/${continueLesson.language}/${continueLesson.id}`}
            className="arena-btn-primary"
          >
            <BookOpen className="w-4 h-4" />
            Continue Learning
          </Link>
          <Link to="/visual-lab" className="arena-btn-secondary">
            <FlaskConical className="w-4 h-4" />
            Open Visual Lab
          </Link>
        </div>
      </section>

      {/* Progress Overview KPIs */}
      <section aria-label="Progress summary" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Total XP</span>
            <TrendingUp className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {progress.xp}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
            {rankInfo.next ? `${rankInfo.xpToNext} to ${rankInfo.next.name}` : 'Max rank'}
          </p>
        </div>

        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Current Rank</span>
            <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-2 text-xl font-bold text-[var(--text-primary)] truncate">
            {rankInfo.current.name}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
            {Object.keys(progress.unlockedAchievements).length} badges earned
          </p>
        </div>

        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
            {currentStreak > 0 ? 'Active streak' : 'Start today'}
          </p>
        </div>

        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Lessons Done</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {progress.completedLessons.length}
            <span className="text-sm font-normal text-[var(--text-tertiary)]">
              /{ALL_LESSONS.length}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">Across 5 languages</p>
        </div>

        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Code Solved</span>
            <Swords className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {codingSolved}
            <span className="text-sm font-normal text-[var(--text-tertiary)]">
              /{CODING_CHALLENGES.length}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
            {totalAttempts} concept drills
          </p>
        </div>

        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Accuracy</span>
            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums text-[var(--text-primary)]">
            {accuracy !== null ? `${accuracy}%` : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">
            {totalAttempts > 0 ? `${totalCorrect}/${totalAttempts} correct` : 'No attempts yet'}
          </p>
        </div>
      </section>

      {/* Continue Learning + Daily Challenge */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Continue Learning Card */}
        <div className="arena-card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                Continue Learning
              </span>
              <span className="px-2 py-0.5 rounded text-xs font-medium bg-sky-50 text-sky-700 border border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800 uppercase">
                {continueLesson.language}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {continueLesson.title}
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">{continueLesson.subtitle}</p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
            <span className="text-xs text-[var(--text-tertiary)]">
              {continueLesson.difficulty} • ~{continueLesson.estimatedMinutes} min • +
              {continueLesson.xpReward} XP
            </span>
            <Link
              to={`/learn/${continueLesson.language}/${continueLesson.id}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Open Lesson
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Daily Challenge Card */}
        <div className="arena-card p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Daily Challenge • {todayKey}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-xs font-medium border ${
                  dailyCompleted
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                    : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                }`}
              >
                {dailyCompleted ? 'Completed' : 'Available'}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">
              {dailyChallenge.title}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] line-clamp-2">
              {dailyChallenge.description}
            </p>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
            <span className="text-xs text-[var(--text-tertiary)]">
              {dailyChallenge.category} • {dailyChallenge.difficulty} • +
              {dailyChallenge.xpReward + 15} XP
            </span>
            <Link
              to="/daily-challenge"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              {dailyCompleted ? 'View Result' : 'Solve Challenge'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Weekly Activity Chart + Recent Activity + Quick Actions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 arena-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Weekly Learning Activity
              </h3>
              <p className="text-xs text-[var(--text-tertiary)]">
                Actual XP earned over the last 7 days
              </p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              Full Analytics
            </Link>
          </div>

          {!hasWeeklyData ? (
            <div className="h-56 rounded-md border border-dashed border-[var(--border-strong)] flex flex-col items-center justify-center text-center p-6">
              <TrendingUp className="w-7 h-7 text-[var(--text-tertiary)] mb-2" />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                No activity recorded this week yet
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)] max-w-sm">
                Complete a lesson, run an algorithm in Visual Lab, or answer practice questions to see your real daily XP chart here.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                      borderRadius: '6px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="xp" name="XP Earned" fill="#0284c7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Recent Activity & Quick Actions */}
        <div className="space-y-5">
          <div className="arena-card p-5 space-y-3">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-2">
              <Link
                to={`/learn/${continueLesson.language}/${continueLesson.id}`}
                className="flex items-center justify-between px-3 py-2 rounded-md border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] text-sm font-medium transition-colors"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  Continue Learning
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)]" />
              </Link>
              <Link
                to="/visual-lab"
                className="flex items-center justify-between px-3 py-2 rounded-md border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] text-sm font-medium transition-colors"
              >
                <span className="flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Open Visual Lab
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)]" />
              </Link>
              <Link
                to="/practice"
                className="flex items-center justify-between px-3 py-2 rounded-md border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] text-sm font-medium transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Swords className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Practice Questions
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)]" />
              </Link>
              <Link
                to="/daily-challenge"
                className="flex items-center justify-between px-3 py-2 rounded-md border border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] text-sm font-medium transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Daily Challenge
                </span>
                <ArrowRight className="w-4 h-4 text-[var(--text-tertiary)]" />
              </Link>
            </div>
          </div>

          <div className="arena-card p-5 space-y-3">
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Recent Activity</h3>
            {recentEvents.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)] py-3">
                Your completed lessons, practice attempts, and unlocked badges will appear here.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {recentEvents.map((event) => (
                  <li
                    key={event.id}
                    className="flex items-start justify-between gap-2 text-xs pb-2.5 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-[var(--text-primary)] truncate">
                        {event.title}
                      </p>
                      <p className="text-[var(--text-tertiary)]">
                        {event.detail} • {formatRelativeTime(event.timestamp)}
                      </p>
                    </div>
                    {event.xpDelta > 0 && (
                      <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                        +{event.xpDelta} XP
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
