import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Layers,
  Swords,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import {
  getLearningPath,
  getLessonsForLanguage,
  LEARNING_PATHS,
} from '../data/learningPaths';
import { LanguageId } from '../types';

export const LearningPathsPage: React.FC = () => {
  const { progress } = useProgress();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramLang = searchParams.get('lang') as LanguageId | null;

  const initialLang: LanguageId =
    paramLang && LEARNING_PATHS.some((p) => p.id === paramLang)
      ? paramLang
      : progress.settings.defaultLanguage;

  const [selectedLang, setSelectedLang] = useState<LanguageId>(initialLang);
  const [expandedPreviewId, setExpandedPreviewId] = useState<string | null>(null);

  const activePath = useMemo(() => getLearningPath(selectedLang), [selectedLang]);
  const languageLessons = useMemo(() => getLessonsForLanguage(selectedLang), [selectedLang]);
  const completedCount = languageLessons.filter((l) =>
    progress.completedLessons.includes(l.id)
  ).length;
  const percent =
    languageLessons.length > 0
      ? Math.round((completedCount / languageLessons.length) * 100)
      : 0;

  const handleSelectLanguage = (lang: LanguageId) => {
    setSelectedLang(lang);
    setSearchParams({ lang });
    setExpandedPreviewId(null);
  };

  return (
    <div className="space-y-6">
      {/* Language Selector Tabs */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {LEARNING_PATHS.map((path) => {
          const lessons = getLessonsForLanguage(path.id);
          const done = lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
          const isSelected = path.id === selectedLang;

          return (
            <button
              key={path.id}
              type="button"
              onClick={() => handleSelectLanguage(path.id)}
              className={`arena-card p-4 text-left transition-all ${
                isSelected
                  ? 'ring-2 ring-sky-600 dark:ring-sky-400 border-sky-600 dark:border-sky-400'
                  : 'hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold text-[var(--text-primary)]">{path.name}</span>
                <span className={`px-2 py-0.5 text-[11px] font-medium rounded border ${path.badgeColor}`}>
                  {done}/{lessons.length}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                {path.tagline}
              </p>
            </button>
          );
        })}
      </section>

      {/* Active Path Header */}
      <section className="arena-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {activePath.name} Learning Roadmap
            </h2>
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
              {activePath.roadmap.length} Topics
            </span>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{activePath.description}</p>
        </div>

        <div className="w-full md:w-64 space-y-2 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[var(--text-secondary)]">Interactive Lessons</span>
            <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
              {completedCount} / {languageLessons.length} ({percent}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Structured Roadmap Timeline */}
      <section className="space-y-3">
        {activePath.roadmap.map((topic) => {
          const lesson = topic.lessonId
            ? languageLessons.find((l) => l.id === topic.lessonId)
            : undefined;
          const isCompleted = lesson ? progress.completedLessons.includes(lesson.id) : false;
          const isExpanded = expandedPreviewId === topic.id;

          return (
            <div
              key={topic.id}
              className="arena-card p-4 sm:p-5 transition-colors hover:border-[var(--border-strong)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                      isCompleted
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : lesson
                          ? 'bg-navy-900 text-white dark:bg-sky-600'
                          : 'bg-[var(--bg-elevated)] text-[var(--text-tertiary)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : topic.order}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-[var(--text-primary)]">
                        {topic.title}
                      </h3>
                      <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                        {topic.difficulty}
                      </span>
                      {lesson ? (
                        <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300">
                          Interactive Lesson • +{lesson.xpReward} XP
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-[11px] font-medium rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                          Syllabus Track
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{topic.summary}</p>
                    {lesson && (
                      <div className="flex items-center gap-3 text-xs text-[var(--text-tertiary)] pt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {lesson.estimatedMinutes} min
                        </span>
                        <span>{lesson.quiz.length} check question(s)</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 sm:pl-4">
                  {lesson ? (
                    <Link
                      to={`/learn/${selectedLang}/${lesson.id}`}
                      className={isCompleted ? 'arena-btn-secondary' : 'arena-btn-primary'}
                    >
                      <BookOpen className="w-4 h-4" />
                      {isCompleted ? 'Review Lesson' : 'Start Lesson'}
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedPreviewId(isExpanded ? null : topic.id)
                      }
                      className="arena-btn-secondary"
                    >
                      <Layers className="w-4 h-4" />
                      Topic Guide
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {!lesson && isExpanded && (
                <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[var(--bg-elevated)]/60 rounded-md p-3.5">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                      Syllabus Milestone
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Focus area: <strong>{topic.summary}</strong> You can reinforce this topic right now in Practice Arena or ask AI Mentor for guided examples.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link to="/practice" className="arena-btn-secondary text-xs py-1.5 px-3">
                      <Swords className="w-3.5 h-3.5" />
                      Practice Arena
                    </Link>
                    <Link to="/visual-lab" className="arena-btn-secondary text-xs py-1.5 px-3">
                      Visual Lab
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
};
