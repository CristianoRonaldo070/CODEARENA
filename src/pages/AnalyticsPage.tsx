import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart2, BookOpen, Flame, Target, TrendingUp } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { ALL_LESSONS, getLessonsForLanguage, LEARNING_PATHS } from '../data/learningPaths';
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  formatShortMonthDay,
  formatShortWeekday,
  getRecentDateKeys,
} from '../utils/date';

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: '#10b981',
  Intermediate: '#0284c7',
  Advanced: '#f59e0b',
};

export const AnalyticsPage: React.FC = () => {
  const { progress } = useProgress();

  const attempts = Object.values(progress.questionAttempts);
  const totalAttemptCount = attempts.reduce((sum, a) => sum + a.attempts, 0);
  const totalCorrectCount = attempts.reduce((sum, a) => sum + a.correctCount, 0);
  const accuracy =
    totalAttemptCount > 0 ? Math.round((totalCorrectCount / totalAttemptCount) * 100) : null;

  const currentStreak = calculateCurrentStreak(progress.activeDates);
  const longestStreak = calculateLongestStreak(progress.activeDates);

  const weeklyData = useMemo(() => {
    return getRecentDateKeys(7).map((key) => {
      const events = progress.activityLog.filter((e) => e.dateKey === key);
      return {
        label: formatShortWeekday(key),
        xp: events.reduce((sum, e) => sum + e.xpDelta, 0),
        events: events.length,
      };
    });
  }, [progress.activityLog]);

  const monthlyData = useMemo(() => {
    return getRecentDateKeys(30).map((key) => {
      const events = progress.activityLog.filter((e) => e.dateKey === key);
      return {
        label: formatShortMonthDay(key),
        xp: events.reduce((sum, e) => sum + e.xpDelta, 0),
        events: events.length,
      };
    });
  }, [progress.activityLog]);

  const languageCompletionData = useMemo(() => {
    return LEARNING_PATHS.map((path) => {
      const lessons = getLessonsForLanguage(path.id);
      const completed = lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
      return {
        language: path.shortName,
        completed,
        total: lessons.length,
        percent: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
      };
    });
  }, [progress.completedLessons]);

  const difficultyDistribution = useMemo(() => {
    const counts: Record<string, number> = { Beginner: 0, Intermediate: 0, Advanced: 0 };
    for (const a of attempts) {
      counts[a.difficulty] = (counts[a.difficulty] ?? 0) + a.attempts;
    }
    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([name, value]) => ({ name, value }));
  }, [attempts]);

  const { strongestTopics, needsImprovementTopics } = useMemo(() => {
    const map: Record<string, { attempts: number; correct: number }> = {};
    for (const a of attempts) {
      if (!map[a.category]) map[a.category] = { attempts: 0, correct: 0 };
      map[a.category].attempts += a.attempts;
      map[a.category].correct += a.correctCount;
    }
    const entries = Object.entries(map).map(([topic, stat]) => ({
      topic,
      attempts: stat.attempts,
      accuracy: Math.round((stat.correct / stat.attempts) * 100),
    }));
    const strongest = [...entries]
      .filter((e) => e.accuracy >= 70)
      .sort((a, b) => b.accuracy - a.accuracy)
      .slice(0, 4);
    const improve = [...entries]
      .filter((e) => e.accuracy < 70)
      .sort((a, b) => a.accuracy - b.accuracy)
      .slice(0, 4);
    return { strongestTopics: strongest, needsImprovementTopics: improve };
  }, [attempts]);

  const streakGridDates = useMemo(() => {
    const activeSet = new Set(progress.activeDates);
    return getRecentDateKeys(28).map((key) => ({
      dateKey: key,
      label: formatShortMonthDay(key),
      active: activeSet.has(key),
    }));
  }, [progress.activeDates]);

  const hasWeekly = weeklyData.some((d) => d.events > 0 || d.xp > 0);
  const hasMonthly = monthlyData.some((d) => d.events > 0 || d.xp > 0);

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Total XP Earned</span>
            <TrendingUp className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">{progress.xp}</p>
        </div>
        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Lessons Completed</span>
            <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {progress.completedLessons.length}/{ALL_LESSONS.length}
          </p>
        </div>
        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Questions & Accuracy</span>
            <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {totalAttemptCount}
            <span className="text-sm font-normal text-[var(--text-tertiary)] ml-2">
              ({accuracy !== null ? `${accuracy}%` : '—'})
            </span>
          </p>
        </div>
        <div className="arena-card p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
            <span>Streaks (Current / Best)</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold tabular-nums">
            {currentStreak}d / {longestStreak}d
          </p>
        </div>
      </section>

      {/* Weekly & Monthly Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="arena-card p-5 space-y-3">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Weekly Activity</h3>
            <p className="text-xs text-[var(--text-tertiary)]">XP earned per day (last 7 days)</p>
          </div>
          {!hasWeekly ? (
            <div className="h-56 rounded border border-dashed border-[var(--border-strong)] flex flex-col items-center justify-center p-6 text-center">
              <BarChart2 className="w-6 h-6 text-[var(--text-tertiary)] mb-2" />
              <p className="text-xs text-[var(--text-secondary)]">
                No weekly data yet. Complete lessons or practice questions to populate this chart.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="xp" name="XP" fill="#0284c7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="arena-card p-5 space-y-3">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">Monthly Activity</h3>
            <p className="text-xs text-[var(--text-tertiary)]">30-day XP trend</p>
          </div>
          {!hasMonthly ? (
            <div className="h-56 rounded border border-dashed border-[var(--border-strong)] flex flex-col items-center justify-center p-6 text-center">
              <TrendingUp className="w-6 h-6 text-[var(--text-tertiary)] mb-2" />
              <p className="text-xs text-[var(--text-secondary)]">
                Your 30-day learning curve will appear once you record activity.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} interval={5} />
                  <YAxis tick={{ fontSize: 12, fill: 'var(--text-tertiary)' }} allowDecimals={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="xp"
                    name="XP"
                    stroke="#0284c7"
                    fill="#0284c7"
                    fillOpacity={0.18}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Topic Completion & Difficulty Distribution */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="arena-card p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Topic Completion by Language
            </h3>
            <p className="text-xs text-[var(--text-tertiary)]">
              Percentage of interactive syllabus completed
            </p>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={languageCompletionData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} />
                <YAxis type="category" dataKey="language" tick={{ fontSize: 12, fill: 'var(--text-primary)' }} width={60} />
                <Tooltip formatter={(val) => [`${val}%`, 'Completed']} />
                <Bar dataKey="percent" fill="#059669" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="arena-card p-5 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Practice Difficulty Distribution
            </h3>
            <p className="text-xs text-[var(--text-tertiary)]">
              Attempts grouped by question difficulty
            </p>
          </div>
          {difficultyDistribution.length === 0 ? (
            <div className="h-56 rounded border border-dashed border-[var(--border-strong)] flex items-center justify-center p-6 text-center">
              <p className="text-xs text-[var(--text-secondary)]">
                Answer questions in Practice Arena to analyze your difficulty breakdown.
              </p>
            </div>
          ) : (
            <div className="h-56 w-full flex flex-col sm:flex-row items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={difficultyDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {difficultyDistribution.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={DIFFICULTY_COLORS[entry.name] ?? '#64748b'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex sm:flex-col gap-3 shrink-0 pr-4 text-xs">
                {difficultyDistribution.map((d) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-sm"
                      style={{ backgroundColor: DIFFICULTY_COLORS[d.name] ?? '#64748b' }}
                    />
                    <span className="text-[var(--text-primary)] font-medium">{d.name}</span>
                    <span className="font-mono text-[var(--text-tertiary)]">({d.value})</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Strongest Topics, Topics Needing Improvement, and Streak History */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="arena-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">Strongest Topics</h3>
          {strongestTopics.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              Not enough practice data yet (topics with ≥70% accuracy appear here).
            </p>
          ) : (
            <ul className="space-y-2.5">
              {strongestTopics.map((item) => (
                <li key={item.topic} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{item.topic}</span>
                  <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                    {item.accuracy}% ({item.attempts} tries)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="arena-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Topics Needing Improvement
          </h3>
          {needsImprovementTopics.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)]">
              {attempts.length === 0
                ? 'Practice across categories to identify areas that need extra review.'
                : 'No weak topics detected right now—keep practicing across new categories!'}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {needsImprovementTopics.map((item) => (
                <li key={item.topic} className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-primary)]">{item.topic}</span>
                  <span className="font-mono font-semibold text-amber-600 dark:text-amber-400">
                    {item.accuracy}% ({item.attempts} tries)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="arena-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              28-Day Streak History
            </h3>
            <span className="text-[11px] text-[var(--text-tertiary)]">Last 4 weeks</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {streakGridDates.map((cell) => (
              <div
                key={cell.dateKey}
                title={`${cell.label}: ${cell.active ? 'Active' : 'No activity'}`}
                className={`h-7 rounded border text-[10px] font-mono flex items-center justify-center ${
                  cell.active
                    ? 'bg-emerald-500 border-emerald-600 text-white font-semibold'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] text-[var(--text-tertiary)]'
                }`}
              >
                {cell.dateKey.slice(-2)}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
