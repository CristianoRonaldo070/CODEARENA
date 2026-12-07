import { AchievementDefinition, RankDefinition, UserProgressData } from '../types';
import { calculateCurrentStreak } from '../utils/date';

export const RANKS: RankDefinition[] = [
  {
    id: 'novice',
    name: 'Novice',
    minXp: 0,
    description: 'Building your core syntax, logic, and problem-solving habits.',
    unlockCondition: 'Default starting rank (0 XP)',
    colorClass: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    accentHex: '#64748b',
  },
  {
    id: 'apprentice',
    name: 'Apprentice',
    minXp: 750,
    description: 'Consistent daily coding across fundamentals, loops, arrays, and debugging.',
    unlockCondition: 'Reach 750 XP (~1–2 weeks of steady daily lessons & coding)',
    colorClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
    accentHex: '#0284c7',
  },
  {
    id: 'developer',
    name: 'Developer',
    minXp: 2000,
    description: 'Writes clean algorithmic solutions and uses core data structures fluently.',
    unlockCondition: 'Reach 2,000 XP (~3–4 weeks of sustained practice)',
    colorClass: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
    accentHex: '#4f46e5',
  },
  {
    id: 'specialist',
    name: 'Specialist',
    minXp: 4000,
    description: 'Analyzes time/space complexity and solves multi-step tree & graph problems.',
    unlockCondition: 'Reach 4,000 XP across coding challenges & paths',
    colorClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    accentHex: '#059669',
  },
  {
    id: 'architect',
    name: 'Architect',
    minXp: 7500,
    description: 'Demonstrates long-term mastery across OOP design and algorithmic optimization.',
    unlockCondition: 'Reach 7,500 XP through dedicated mastery',
    colorClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    accentHex: '#d97706',
  },
  {
    id: 'grandmaster',
    name: 'Grandmaster',
    minXp: 12000,
    description: 'Top-tier command of algorithms, data structures, and multi-language engineering.',
    unlockCondition: 'Reach 12,000 XP in CODEARENA',
    colorClass: 'bg-navy-900 text-sky-200 border-navy-700 dark:bg-sky-500/20 dark:text-sky-200 dark:border-sky-500/40',
    accentHex: '#0f1f3d',
  },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_lesson',
    title: 'First Lesson',
    description: 'Complete your very first structured programming lesson.',
    category: 'learning',
    xpBonus: 20,
    iconName: 'BookOpen',
  },
  {
    id: 'first_challenge',
    title: 'First Challenge',
    description: 'Complete a Daily Challenge for the first time.',
    category: 'practice',
    xpBonus: 25,
    iconName: 'CalendarCheck',
  },
  {
    id: 'ten_questions',
    title: '10 Problems Solved',
    description: 'Solve 10 unique coding challenges or concept drills.',
    category: 'practice',
    xpBonus: 40,
    iconName: 'CheckCircle2',
  },
  {
    id: 'twentyfive_questions',
    title: '25 Problems Solved',
    description: 'Solve 25 unique coding challenges or concept drills.',
    category: 'practice',
    xpBonus: 80,
    iconName: 'Award',
  },
  {
    id: 'streak_3',
    title: '3-Day Streak',
    description: 'Maintain active coding or learning for 3 consecutive days.',
    category: 'streak',
    xpBonus: 35,
    iconName: 'Flame',
  },
  {
    id: 'streak_7',
    title: '7-Day Streak',
    description: 'Maintain active coding or learning for 7 consecutive days.',
    category: 'streak',
    xpBonus: 75,
    iconName: 'Zap',
  },
  {
    id: 'sorting_explorer',
    title: 'Sorting Explorer',
    description: 'Inspect all 5 sorting algorithms in the Visual Lab.',
    category: 'visual_lab',
    xpBonus: 40,
    iconName: 'BarChart3',
  },
  {
    id: 'ds_explorer',
    title: 'Data Structure Explorer',
    description: 'Explore at least 4 distinct data structures in the Visual Lab.',
    category: 'visual_lab',
    xpBonus: 40,
    iconName: 'Network',
  },
  {
    id: 'perfect_accuracy',
    title: 'Perfect Accuracy',
    description: 'Achieve 100% accuracy across at least 10 attempted drills.',
    category: 'mastery',
    xpBonus: 60,
    iconName: 'Target',
  },
  {
    id: 'learning_master',
    title: 'Learning Master',
    description: 'Complete at least 10 structured lessons across learning paths.',
    category: 'mastery',
    xpBonus: 90,
    iconName: 'GraduationCap',
  },
];

export function getRankForXp(xp: number): {
  current: RankDefinition;
  next: RankDefinition | null;
  progressPercent: number;
  xpToNext: number;
} {
  let current = RANKS[0];
  let next: RankDefinition | null = RANKS[1] ?? null;

  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      current,
      next: null,
      progressPercent: 100,
      xpToNext: 0,
    };
  }

  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((gained / span) * 100)));

  return {
    current,
    next,
    progressPercent,
    xpToNext: Math.max(0, next.minXp - xp),
  };
}

export function evaluateNewAchievements(progress: UserProgressData): AchievementDefinition[] {
  const unlocked = progress.unlockedAchievements;
  const newlyUnlocked: AchievementDefinition[] = [];

  const solvedConceptIds = new Set(
    Object.values(progress.questionAttempts)
      .filter((q) => q.correctCount > 0)
      .map((q) => q.questionId)
  );
  const solvedCodingIds = new Set(
    Object.values(progress.codingAttempts ?? {})
      .filter((c) => c.solved)
      .map((c) => c.challengeId)
  );
  const totalSolved = solvedConceptIds.size + solvedCodingIds.size;

  const totalAttempts = Object.values(progress.questionAttempts).reduce(
    (sum, q) => sum + q.attempts,
    0
  );
  const totalCorrect = Object.values(progress.questionAttempts).reduce(
    (sum, q) => sum + q.correctCount,
    0
  );
  const currentStreak = calculateCurrentStreak(progress.activeDates);
  const dailyCount = Object.keys(progress.dailyChallengesCompleted).length;

  const checks: Record<string, boolean> = {
    first_lesson: progress.completedLessons.length >= 1,
    first_challenge: dailyCount >= 1,
    ten_questions: totalSolved >= 10,
    twentyfive_questions: totalSolved >= 25,
    streak_3: currentStreak >= 3,
    streak_7: currentStreak >= 7,
    sorting_explorer: progress.visualLabExplored.sortingAlgorithms.length >= 5,
    ds_explorer: progress.visualLabExplored.dataStructures.length >= 4,
    perfect_accuracy: totalAttempts >= 10 && totalCorrect === totalAttempts,
    learning_master: progress.completedLessons.length >= 10,
  };

  for (const achievement of ACHIEVEMENTS) {
    if (!unlocked[achievement.id] && checks[achievement.id]) {
      newlyUnlocked.push(achievement);
    }
  }

  return newlyUnlocked;
}
