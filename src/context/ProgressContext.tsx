import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AchievementDefinition,
  ActivityEvent,
  Difficulty,
  LanguageId,
  QuestionCategory,
  UserProgressData,
  UserSettings,
} from '../types';
import {
  clearProgressStorage,
  createDefaultProgress,
  exportProgressJson,
  loadProgressFromStorage,
  parseImportedProgressJson,
  saveProgressToStorage,
} from '../services/storage';
import { evaluateNewAchievements, getRankForXp } from '../data/gamification';
import { calculateCurrentStreak, getLocalDateKey } from '../utils/date';

interface AchievementToast {
  id: string;
  achievement: AchievementDefinition;
}

interface ProgressContextValue {
  progress: UserProgressData;
  rankInfo: ReturnType<typeof getRankForXp>;
  currentStreak: number;
  achievementToasts: AchievementToast[];
  dismissToast: (id: string) => void;
  setLastAccessedLesson: (lessonId: string, language: LanguageId) => void;
  completeLesson: (lessonId: string, title: string, language: LanguageId, xpReward: number) => boolean;
  recordQuestionAttempt: (params: {
    questionId: string;
    title: string;
    category: QuestionCategory;
    difficulty: Difficulty;
    isCorrect: boolean;
    xpReward: number;
  }) => { xpAwarded: number };
  recordCodingAttempt: (params: {
    challengeId: string;
    title: string;
    category: QuestionCategory;
    difficulty: Difficulty;
    language: LanguageId;
    solved: boolean;
    xpReward: number;
  }) => { xpAwarded: number };
  completeDailyChallenge: (params: {
    dateKey: string;
    questionId: string;
    title: string;
    isCorrect: boolean;
    xpReward: number;
  }) => { xpAwarded: number };
  recordVisualLabVisit: (
    kind: 'sortingAlgorithms' | 'searchingAlgorithms' | 'dataStructures',
    id: string,
    label: string
  ) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  toggleTheme: () => void;
  exportProgress: () => string;
  importProgress: (jsonText: string) => { valid: boolean; error?: string };
  resetProgressKeepSettings: () => void;
  clearAllLocalData: () => void;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

function applyAchievementsAndSave(
  next: UserProgressData,
  onNewToasts: (toasts: AchievementToast[]) => void
): UserProgressData {
  const newAchievements = evaluateNewAchievements(next);
  if (newAchievements.length === 0) {
    saveProgressToStorage(next);
    return next;
  }

  const now = new Date().toISOString();
  const dateKey = getLocalDateKey();
  let bonusXp = 0;
  const updatedUnlocked = { ...next.unlockedAchievements };
  const addedLogs: ActivityEvent[] = [];
  const toasts: AchievementToast[] = [];

  for (const ach of newAchievements) {
    updatedUnlocked[ach.id] = now;
    bonusXp += ach.xpBonus;
    addedLogs.push({
      id: `ach_${ach.id}_${Date.now()}`,
      type: 'achievement_unlocked',
      title: `Unlocked: ${ach.title}`,
      detail: ach.description,
      xpDelta: ach.xpBonus,
      timestamp: now,
      dateKey,
      topic: 'Achievements',
    });
    toasts.push({ id: `${ach.id}_${Date.now()}`, achievement: ach });
  }

  const finalized: UserProgressData = {
    ...next,
    xp: next.xp + bonusXp,
    unlockedAchievements: updatedUnlocked,
    activityLog: [...addedLogs, ...next.activityLog].slice(0, 150),
  };

  saveProgressToStorage(finalized);
  onNewToasts(toasts);
  return finalized;
}

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgressData>(() => loadProgressFromStorage());
  const [achievementToasts, setAchievementToasts] = useState<AchievementToast[]>([]);

  // Apply theme, font size, and animation preference to document root
  useEffect(() => {
    const root = document.documentElement;
    if (progress.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.classList.remove('font-size-sm', 'font-size-md', 'font-size-lg');
    root.classList.add(`font-size-${progress.settings.fontSize}`);

    if (progress.settings.animationPreference === 'reduced') {
      root.classList.add('reduce-motion');
    } else {
      root.classList.remove('reduce-motion');
    }
  }, [progress.settings]);

  const enqueueToasts = useCallback((toasts: AchievementToast[]) => {
    if (!toasts.length) return;
    setAchievementToasts((prev) => [...prev, ...toasts]);
    window.setTimeout(() => {
      setAchievementToasts((prev) =>
        prev.filter((t) => !toasts.some((added) => added.id === t.id))
      );
    }, 5500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setAchievementToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setLastAccessedLesson = useCallback((lessonId: string, language: LanguageId) => {
    setProgress((prev) => {
      if (prev.lastAccessedLessonId === lessonId && prev.lastAccessedLanguage === language) {
        return prev;
      }
      const next: UserProgressData = {
        ...prev,
        lastAccessedLessonId: lessonId,
        lastAccessedLanguage: language,
      };
      saveProgressToStorage(next);
      return next;
    });
  }, []);

  const completeLesson = useCallback(
    (lessonId: string, title: string, language: LanguageId, xpReward: number): boolean => {
      let wasNewlyCompleted = false;
      setProgress((prev) => {
        if (prev.completedLessons.includes(lessonId)) {
          return prev;
        }
        wasNewlyCompleted = true;
        const now = new Date().toISOString();
        const dateKey = getLocalDateKey();
        const event: ActivityEvent = {
          id: `lesson_${lessonId}_${Date.now()}`,
          type: 'lesson_completed',
          title: `Completed lesson: ${title}`,
          detail: `${language.toUpperCase()} Learning Path`,
          xpDelta: xpReward,
          timestamp: now,
          dateKey,
          topic: language.toUpperCase(),
        };

        const next: UserProgressData = {
          ...prev,
          xp: prev.xp + xpReward,
          completedLessons: [...prev.completedLessons, lessonId],
          lastAccessedLessonId: lessonId,
          lastAccessedLanguage: language,
          activeDates: Array.from(new Set([...prev.activeDates, dateKey])),
          activityLog: [event, ...prev.activityLog].slice(0, 150),
        };
        return applyAchievementsAndSave(next, enqueueToasts);
      });
      return wasNewlyCompleted;
    },
    [enqueueToasts]
  );

  const recordQuestionAttempt = useCallback(
    (params: {
      questionId: string;
      title: string;
      category: QuestionCategory;
      difficulty: Difficulty;
      isCorrect: boolean;
      xpReward: number;
    }): { xpAwarded: number } => {
      let awarded = 0;
      setProgress((prev) => {
        const existing = prev.questionAttempts[params.questionId];
        const alreadyAwarded = existing?.xpAwarded ?? false;
        awarded = params.isCorrect && !alreadyAwarded ? params.xpReward : 0;

        const now = new Date().toISOString();
        const dateKey = getLocalDateKey();

        const updatedRecord = {
          questionId: params.questionId,
          category: params.category,
          difficulty: params.difficulty,
          attempts: (existing?.attempts ?? 0) + 1,
          correctCount: (existing?.correctCount ?? 0) + (params.isCorrect ? 1 : 0),
          lastAttemptCorrect: params.isCorrect,
          lastAttemptAt: now,
          xpAwarded: alreadyAwarded || params.isCorrect,
        };

        const event: ActivityEvent = {
          id: `q_${params.questionId}_${Date.now()}`,
          type: 'question_answered',
          title: params.isCorrect ? `Solved: ${params.title}` : `Attempted: ${params.title}`,
          detail: `${params.category} • ${params.difficulty}`,
          xpDelta: awarded,
          timestamp: now,
          dateKey,
          topic: params.category,
          isCorrect: params.isCorrect,
        };

        const next: UserProgressData = {
          ...prev,
          xp: prev.xp + awarded,
          questionAttempts: {
            ...prev.questionAttempts,
            [params.questionId]: updatedRecord,
          },
          activeDates: Array.from(new Set([...prev.activeDates, dateKey])),
          activityLog: [event, ...prev.activityLog].slice(0, 150),
        };

        return applyAchievementsAndSave(next, enqueueToasts);
      });
      return { xpAwarded: awarded };
    },
    [enqueueToasts]
  );

  const recordCodingAttempt = useCallback(
    (params: {
      challengeId: string;
      title: string;
      category: QuestionCategory;
      difficulty: Difficulty;
      language: LanguageId;
      solved: boolean;
      xpReward: number;
    }): { xpAwarded: number } => {
      let awarded = 0;
      setProgress((prev) => {
        const currentMap = prev.codingAttempts ?? {};
        const existing = currentMap[params.challengeId];
        const alreadyAwarded = existing?.xpAwarded ?? false;
        awarded = params.solved && !alreadyAwarded ? params.xpReward : 0;

        const now = new Date().toISOString();
        const dateKey = getLocalDateKey();

        const updatedRecord = {
          challengeId: params.challengeId,
          category: params.category,
          difficulty: params.difficulty,
          attempts: (existing?.attempts ?? 0) + 1,
          solved: Boolean(existing?.solved || params.solved),
          lastLanguage: params.language,
          lastAttemptAt: now,
          xpAwarded: alreadyAwarded || params.solved,
        };

        const event: ActivityEvent = {
          id: `code_${params.challengeId}_${Date.now()}`,
          type: 'coding_solved',
          title: params.solved
            ? `Passed coding challenge: ${params.title}`
            : `Tested code: ${params.title}`,
          detail: `${params.language.toUpperCase()} • ${params.category}`,
          xpDelta: awarded,
          timestamp: now,
          dateKey,
          topic: params.category,
          isCorrect: params.solved,
        };

        const next: UserProgressData = {
          ...prev,
          xp: prev.xp + awarded,
          codingAttempts: {
            ...currentMap,
            [params.challengeId]: updatedRecord,
          },
          activeDates: Array.from(new Set([...prev.activeDates, dateKey])),
          activityLog: [event, ...prev.activityLog].slice(0, 150),
        };

        return applyAchievementsAndSave(next, enqueueToasts);
      });
      return { xpAwarded: awarded };
    },
    [enqueueToasts]
  );

  const completeDailyChallenge = useCallback(
    (params: {
      dateKey: string;
      questionId: string;
      title: string;
      isCorrect: boolean;
      xpReward: number;
    }): { xpAwarded: number } => {
      let awarded = 0;
      setProgress((prev) => {
        if (prev.dailyChallengesCompleted[params.dateKey]) {
          return prev;
        }
        awarded = params.isCorrect ? params.xpReward : 5;
        const now = new Date().toISOString();
        const event: ActivityEvent = {
          id: `daily_${params.dateKey}_${Date.now()}`,
          type: 'daily_challenge',
          title: `Daily Challenge (${params.dateKey}): ${params.title}`,
          detail: params.isCorrect ? 'Solved accurately' : 'Completed attempt',
          xpDelta: awarded,
          timestamp: now,
          dateKey: params.dateKey,
          topic: 'Daily Challenge',
          isCorrect: params.isCorrect,
        };

        const next: UserProgressData = {
          ...prev,
          xp: prev.xp + awarded,
          dailyChallengesCompleted: {
            ...prev.dailyChallengesCompleted,
            [params.dateKey]: {
              questionId: params.questionId,
              completedAt: now,
              isCorrect: params.isCorrect,
              xpAwarded: awarded,
            },
          },
          activeDates: Array.from(new Set([...prev.activeDates, params.dateKey])),
          activityLog: [event, ...prev.activityLog].slice(0, 150),
        };

        return applyAchievementsAndSave(next, enqueueToasts);
      });
      return { xpAwarded: awarded };
    },
    [enqueueToasts]
  );

  const recordVisualLabVisit = useCallback(
    (
      kind: 'sortingAlgorithms' | 'searchingAlgorithms' | 'dataStructures',
      id: string,
      _label: string
    ) => {
      setProgress((prev) => {
        const existingList = prev.visualLabExplored[kind];
        if (existingList.includes(id)) {
          return prev;
        }
        const dateKey = getLocalDateKey();

        const next: UserProgressData = {
          ...prev,
          visualLabExplored: {
            ...prev.visualLabExplored,
            [kind]: [...existingList, id],
          },
          activeDates: Array.from(new Set([...prev.activeDates, dateKey])),
        };
        return applyAchievementsAndSave(next, enqueueToasts);
      });
    },
    [enqueueToasts]
  );

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    setProgress((prev) => {
      const next: UserProgressData = {
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
        },
      };
      saveProgressToStorage(next);
      return next;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setProgress((prev) => {
      const nextTheme = prev.settings.theme === 'dark' ? 'light' : 'dark';
      const next: UserProgressData = {
        ...prev,
        settings: {
          ...prev.settings,
          theme: nextTheme,
        },
      };
      saveProgressToStorage(next);
      return next;
    });
  }, []);

  const exportProgress = useCallback(() => exportProgressJson(progress), [progress]);

  const importProgress = useCallback((jsonText: string) => {
    const parsed = parseImportedProgressJson(jsonText);
    if (!parsed.valid || !parsed.data) {
      return { valid: false, error: parsed.error };
    }
    saveProgressToStorage(parsed.data);
    setProgress(parsed.data);
    return { valid: true };
  }, []);

  const resetProgressKeepSettings = useCallback(() => {
    setProgress((prev) => {
      const fresh = createDefaultProgress();
      fresh.settings = { ...prev.settings };
      saveProgressToStorage(fresh);
      return fresh;
    });
  }, []);

  const clearAllLocalData = useCallback(() => {
    clearProgressStorage();
    const fresh = createDefaultProgress();
    saveProgressToStorage(fresh);
    setProgress(fresh);
  }, []);

  const rankInfo = useMemo(() => getRankForXp(progress.xp), [progress.xp]);
  const currentStreak = useMemo(
    () => calculateCurrentStreak(progress.activeDates),
    [progress.activeDates]
  );

  const value: ProgressContextValue = {
    progress,
    rankInfo,
    currentStreak,
    achievementToasts,
    dismissToast,
    setLastAccessedLesson,
    completeLesson,
    recordQuestionAttempt,
    recordCodingAttempt,
    completeDailyChallenge,
    recordVisualLabVisit,
    updateSettings,
    toggleTheme,
    exportProgress,
    importProgress,
    resetProgressKeepSettings,
    clearAllLocalData,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
