import { LanguageId, UserProgressData, UserSettings } from '../types';

export const STORAGE_KEY = 'codearnea_progress_v1';
export const STORAGE_VERSION = 1;

const VALID_LANGUAGES: LanguageId[] = ['java', 'python', 'c', 'cpp', 'javascript'];

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  fontSize: 'md',
  animationPreference: 'full',
  defaultLanguage: 'python',
  learnerName: 'Learner',
};

export function createDefaultProgress(): UserProgressData {
  return {
    storageVersion: STORAGE_VERSION,
    xp: 0,
    completedLessons: [],
    lastAccessedLessonId: null,
    lastAccessedLanguage: 'python',
    questionAttempts: {},
    codingAttempts: {},
    dailyChallengesCompleted: {},
    unlockedAchievements: {},
    visualLabExplored: {
      sortingAlgorithms: [],
      searchingAlgorithms: [],
      dataStructures: [],
    },
    activeDates: [],
    activityLog: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function sanitizeSettings(raw: unknown): UserSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  const obj = raw as Record<string, unknown>;
  return {
    theme: obj.theme === 'dark' ? 'dark' : 'light',
    fontSize: obj.fontSize === 'sm' || obj.fontSize === 'lg' ? obj.fontSize : 'md',
    animationPreference: obj.animationPreference === 'reduced' ? 'reduced' : 'full',
    defaultLanguage: VALID_LANGUAGES.includes(obj.defaultLanguage as LanguageId)
      ? (obj.defaultLanguage as LanguageId)
      : 'python',
    learnerName:
      typeof obj.learnerName === 'string' && obj.learnerName.trim().length > 0
        ? obj.learnerName.trim().slice(0, 32)
        : 'Learner',
  };
}

export function validateAndNormalizeProgress(raw: unknown): {
  valid: boolean;
  data?: UserProgressData;
  error?: string;
} {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { valid: false, error: 'Backup file must contain a valid JSON object.' };
  }

  const obj = raw as Record<string, unknown>;

  if (obj.storageVersion !== STORAGE_VERSION) {
    return {
      valid: false,
      error: `Unsupported storage version (${String(obj.storageVersion ?? 'missing')}). Expected version ${STORAGE_VERSION}.`,
    };
  }

  if (typeof obj.xp !== 'number' || !Number.isFinite(obj.xp) || obj.xp < 0) {
    return { valid: false, error: 'Invalid XP value in backup data.' };
  }

  if (!isStringArray(obj.completedLessons)) {
    return { valid: false, error: 'Invalid completedLessons list in backup data.' };
  }

  if (obj.questionAttempts !== undefined && (typeof obj.questionAttempts !== 'object' || obj.questionAttempts === null)) {
    return { valid: false, error: 'Invalid questionAttempts structure in backup data.' };
  }

  const defaults = createDefaultProgress();
  const visualRaw =
    obj.visualLabExplored && typeof obj.visualLabExplored === 'object'
      ? (obj.visualLabExplored as Record<string, unknown>)
      : {};

  const normalized: UserProgressData = {
    storageVersion: STORAGE_VERSION,
    xp: Math.floor(obj.xp),
    completedLessons: Array.from(new Set(obj.completedLessons)),
    lastAccessedLessonId:
      typeof obj.lastAccessedLessonId === 'string' ? obj.lastAccessedLessonId : null,
    lastAccessedLanguage: VALID_LANGUAGES.includes(obj.lastAccessedLanguage as LanguageId)
      ? (obj.lastAccessedLanguage as LanguageId)
      : defaults.lastAccessedLanguage,
    questionAttempts:
      obj.questionAttempts && typeof obj.questionAttempts === 'object'
        ? (obj.questionAttempts as UserProgressData['questionAttempts'])
        : {},
    codingAttempts:
      obj.codingAttempts && typeof obj.codingAttempts === 'object'
        ? (obj.codingAttempts as UserProgressData['codingAttempts'])
        : {},
    dailyChallengesCompleted:
      obj.dailyChallengesCompleted && typeof obj.dailyChallengesCompleted === 'object'
        ? (obj.dailyChallengesCompleted as UserProgressData['dailyChallengesCompleted'])
        : {},
    unlockedAchievements:
      obj.unlockedAchievements && typeof obj.unlockedAchievements === 'object'
        ? (obj.unlockedAchievements as Record<string, string>)
        : {},
    visualLabExplored: {
      sortingAlgorithms: isStringArray(visualRaw.sortingAlgorithms)
        ? Array.from(new Set(visualRaw.sortingAlgorithms))
        : [],
      searchingAlgorithms: isStringArray(visualRaw.searchingAlgorithms)
        ? Array.from(new Set(visualRaw.searchingAlgorithms))
        : [],
      dataStructures: isStringArray(visualRaw.dataStructures)
        ? Array.from(new Set(visualRaw.dataStructures))
        : [],
    },
    activeDates: isStringArray(obj.activeDates) ? Array.from(new Set(obj.activeDates)) : [],
    activityLog: Array.isArray(obj.activityLog) ? obj.activityLog.slice(0, 150) : [],
    settings: sanitizeSettings(obj.settings),
  };

  return { valid: true, data: normalized };
}

export function loadProgressFromStorage(): UserProgressData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed: unknown = JSON.parse(raw);
    const result = validateAndNormalizeProgress(parsed);
    if (result.valid && result.data) {
      return result.data;
    }
    return createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgressToStorage(data: UserProgressData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or storage restriction errors gracefully
  }
}

export function clearProgressStorage(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore errors
  }
}

export function exportProgressJson(data: UserProgressData): string {
  return JSON.stringify(data, null, 2);
}

export function parseImportedProgressJson(jsonText: string): {
  valid: boolean;
  data?: UserProgressData;
  error?: string;
} {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    return validateAndNormalizeProgress(parsed);
  } catch {
    return { valid: false, error: 'Selected file is not valid JSON.' };
  }
}
