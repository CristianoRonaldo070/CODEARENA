export type LanguageId = 'java' | 'python' | 'c' | 'cpp' | 'javascript';

export type ThemeMode = 'light' | 'dark';
export type FontSizeMode = 'sm' | 'md' | 'lg';
export type AnimationPreference = 'full' | 'reduced';

export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface LessonQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  language: LanguageId;
  order: number;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  difficulty: Difficulty;
  xpReward: number;
  explanation: string[];
  concepts: { title: string; detail: string }[];
  syntaxExample: {
    label: string;
    code: string;
  };
  codeExample: {
    title: string;
    code: string;
    expectedOutput: string;
  };
  commonMistakes: string[];
  notes: string[];
  quiz: LessonQuizQuestion[];
  codingPrompt?: {
    title: string;
    instruction: string;
    starterCode: string;
    sampleInput?: string;
  };
}

export interface RoadmapTopic {
  id: string;
  title: string;
  order: number;
  difficulty: Difficulty;
  summary: string;
  lessonId?: string; // linked interactive lesson if available in syllabus
}

export interface LearningPath {
  id: LanguageId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  badgeColor: string;
  roadmap: RoadmapTopic[];
}

export type QuestionCategory =
  | 'Arrays'
  | 'Strings'
  | 'Loops'
  | 'Functions'
  | 'OOP'
  | 'Searching'
  | 'Sorting'
  | 'Stack'
  | 'Queue'
  | 'Linked Lists'
  | 'Trees'
  | 'Graphs';

export type QuestionType =
  | 'mcq'
  | 'predict_output'
  | 'find_error'
  | 'arrange_code'
  | 'algorithm_trace'
  | 'complexity';

export interface Question {
  id: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  type: QuestionType;
  language?: LanguageId | 'pseudocode';
  title: string;
  prompt: string;
  codeSnippet?: string;
  options?: string[]; // used for mcq, predict_output, find_error, algorithm_trace, complexity
  correctIndex?: number;
  arrangeLines?: string[]; // scrambled or ordered lines; correctOrder stores indices in arrangeLines
  correctOrder?: number[];
  explanation: string;
  xpReward: number;
}

export type RankId =
  | 'novice'
  | 'apprentice'
  | 'developer'
  | 'specialist'
  | 'architect'
  | 'grandmaster';

export interface RankDefinition {
  id: RankId;
  name: string;
  minXp: number;
  description: string;
  unlockCondition: string;
  colorClass: string;
  accentHex: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  category: 'learning' | 'practice' | 'streak' | 'visual_lab' | 'mastery';
  xpBonus: number;
  iconName: string;
}

export interface CodingTestCase {
  id: string;
  label: string;
  args: unknown[];
  expected: unknown;
  isHidden?: boolean;
}

export interface CodingChallenge {
  id: string;
  title: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  functionName: string;
  starterCode: {
    python: string;
    javascript: string;
    java?: string;
    c?: string;
    cpp?: string;
  };
  referenceSolution: {
    python: string;
    javascript: string;
  };
  testCases: CodingTestCase[];
  xpReward: number;
}

export interface CodingAttemptRecord {
  challengeId: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  attempts: number;
  solved: boolean;
  lastLanguage: LanguageId;
  lastAttemptAt: string;
  xpAwarded: boolean;
}

export interface ActivityEvent {
  id: string;
  type:
    | 'lesson_completed'
    | 'question_answered'
    | 'coding_solved'
    | 'daily_challenge'
    | 'achievement_unlocked'
    | 'visual_lab_used';
  title: string;
  detail: string;
  xpDelta: number;
  timestamp: string; // ISO string
  dateKey: string; // YYYY-MM-DD local date
  topic?: string;
  isCorrect?: boolean;
}

export interface QuestionAttemptRecord {
  questionId: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  attempts: number;
  correctCount: number;
  lastAttemptCorrect: boolean;
  lastAttemptAt: string;
  xpAwarded: boolean;
}

export interface UserSettings {
  theme: ThemeMode;
  fontSize: FontSizeMode;
  animationPreference: AnimationPreference;
  defaultLanguage: LanguageId;
  learnerName: string;
}

export interface UserProgressData {
  storageVersion: number;
  xp: number;
  completedLessons: string[];
  lastAccessedLessonId: string | null;
  lastAccessedLanguage: LanguageId;
  questionAttempts: Record<string, QuestionAttemptRecord>;
  codingAttempts?: Record<string, CodingAttemptRecord>;
  dailyChallengesCompleted: Record<
    string,
    {
      questionId: string;
      completedAt: string;
      isCorrect: boolean;
      xpAwarded: number;
    }
  >;
  unlockedAchievements: Record<string, string>; // achievementId -> ISO timestamp
  visualLabExplored: {
    sortingAlgorithms: string[];
    searchingAlgorithms: string[];
    dataStructures: string[];
  };
  activeDates: string[]; // unique YYYY-MM-DD dates with learning activity
  activityLog: ActivityEvent[];
  settings: UserSettings;
}

// Visual Lab step models
export type SortElementState = 'default' | 'comparing' | 'swapping' | 'pivot' | 'sorted';

export interface SortStep {
  array: number[];
  states: SortElementState[];
  comparisons: number;
  swaps: number;
  activeLine: number;
  description: string;
}

export type SearchElementState = 'default' | 'in_range' | 'checking' | 'found' | 'eliminated';

export interface SearchStep {
  array: number[];
  states: SearchElementState[];
  low?: number;
  high?: number;
  mid?: number;
  currentIndex: number;
  comparisons: number;
  foundIndex: number | null;
  done: boolean;
  activeLine: number;
  description: string;
}

export interface ExecutionStatusResponse {
  enabled: boolean;
  docker_available: boolean;
  supported_languages: LanguageId[];
  message: string;
  limits: {
    timeout_seconds: number;
    memory_limit: string;
    cpu_limit: string;
    max_output_bytes: number;
  };
}

export interface ExecutionResponse {
  success: boolean;
  status: 'completed' | 'compile_error' | 'runtime_error' | 'timeout' | 'disabled' | 'error';
  stdout: string;
  stderr: string;
  execution_time_ms: number | null;
  message: string;
}

export interface MentorStatusResponse {
  enabled: boolean;
  available: boolean;
  model: string | null;
  message: string;
}

export interface MentorChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
