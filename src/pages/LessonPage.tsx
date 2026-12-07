import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  Info,
  Lightbulb,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { getLessonById, getLessonsForLanguage } from '../data/learningPaths';
import { CodeBlock } from '../components/common/CodeBlock';
import { CodeRunnerCard } from '../components/learning/CodeRunnerCard';
import { LanguageId } from '../types';

export const LessonPage: React.FC = () => {
  const { language, lessonId } = useParams<{ language: LanguageId; lessonId: string }>();
  const navigate = useNavigate();
  const { progress, setLastAccessedLesson, completeLesson } = useProgress();

  const lesson = useMemo(() => (lessonId ? getLessonById(lessonId) : undefined), [lessonId]);
  const siblingLessons = useMemo(
    () => (lesson ? getLessonsForLanguage(lesson.language) : []),
    [lesson]
  );

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuiz, setCheckedQuiz] = useState<Record<string, boolean>>({});
  const [completionNotice, setCompletionNotice] = useState<string | null>(null);

  useEffect(() => {
    setSelectedAnswers({});
    setCheckedQuiz({});
    setCompletionNotice(null);
    if (lesson) {
      setLastAccessedLesson(lesson.id, lesson.language);
    }
  }, [lesson, setLastAccessedLesson]);

  if (!lesson) {
    return (
      <div className="arena-card p-8 text-center space-y-4 max-w-xl mx-auto">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">Lesson Not Found</h2>
        <p className="text-sm text-[var(--text-secondary)]">
          The requested lesson ({lessonId ?? 'unknown'}) could not be found.
        </p>
        <Link to="/learn" className="arena-btn-primary">
          Back to Learning Paths
        </Link>
      </div>
    );
  }

  const currentIdx = siblingLessons.findIndex((l) => l.id === lesson.id);
  const prevLesson = currentIdx > 0 ? siblingLessons[currentIdx - 1] : null;
  const nextLesson =
    currentIdx >= 0 && currentIdx < siblingLessons.length - 1
      ? siblingLessons[currentIdx + 1]
      : null;

  const isCompleted = progress.completedLessons.includes(lesson.id);

  const handleComplete = () => {
    const newlyCompleted = completeLesson(
      lesson.id,
      lesson.title,
      lesson.language,
      lesson.xpReward
    );
    if (newlyCompleted) {
      setCompletionNotice(`Lesson marked as completed! +${lesson.xpReward} XP awarded.`);
    } else {
      setCompletionNotice('You have already completed this lesson.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={`/learn?lang=${language ?? lesson.language}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {lesson.language.toUpperCase()} Roadmap
        </Link>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded bg-[var(--bg-elevated)] font-medium text-[var(--text-secondary)]">
            {lesson.difficulty}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
            <Clock className="w-3.5 h-3.5" />
            {lesson.estimatedMinutes} min
          </span>
          <span className="px-2.5 py-1 rounded bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300 font-medium">
            +{lesson.xpReward} XP
          </span>
        </div>
      </div>

      {/* Lesson Header */}
      <header className="arena-card p-6 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <BookOpen className="w-4 h-4" />
            <span>
              {lesson.language.toUpperCase()} • Lesson {lesson.order}
            </span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Completed
            </span>
          )}
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {lesson.title}
        </h2>
        <p className="text-sm text-[var(--text-secondary)]">{lesson.subtitle}</p>
      </header>

      {/* Explanation */}
      <section className="arena-card p-6 space-y-4">
        <h3 className="text-base font-semibold text-[var(--text-primary)]">Concept Overview</h3>
        <div className="space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {lesson.explanation.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-3">
          {lesson.concepts.map((concept) => (
            <div
              key={concept.title}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 p-3.5 space-y-1"
            >
              <p className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                {concept.title}
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {concept.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Syntax & Worked Example */}
      <section className="space-y-4">
        <CodeBlock
          code={lesson.syntaxExample.code}
          language={lesson.language}
          title={`Syntax: ${lesson.syntaxExample.label}`}
        />

        <div className="arena-card p-5 space-y-4">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Worked Example: {lesson.codeExample.title}
          </h3>
          <CodeBlock code={lesson.codeExample.code} language={lesson.language} />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)] mb-1.5">
              Expected Output
            </p>
            <pre className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 font-mono text-xs text-[var(--text-primary)] whitespace-pre-wrap m-0">
              {lesson.codeExample.expectedOutput}
            </pre>
          </div>
        </div>
      </section>

      {/* Optional Interactive Sandbox Runner */}
      {lesson.codingPrompt && (
        <CodeRunnerCard
          title={lesson.codingPrompt.title}
          instruction={lesson.codingPrompt.instruction}
          language={lesson.language}
          starterCode={lesson.codingPrompt.starterCode}
          sampleInput={lesson.codingPrompt.sampleInput}
        />
      )}

      {/* Common Mistakes & Important Notes */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="arena-card p-5 space-y-3 border-l-4 border-l-amber-500">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            Common Mistakes
          </h3>
          <ul className="space-y-2 text-xs text-[var(--text-secondary)] list-disc pl-4">
            {lesson.commonMistakes.map((mistake, idx) => (
              <li key={idx} className="leading-relaxed">
                {mistake}
              </li>
            ))}
          </ul>
        </div>

        <div className="arena-card p-5 space-y-3 border-l-4 border-l-sky-500">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2">
            <Info className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            Important Notes
          </h3>
          <ul className="space-y-2 text-xs text-[var(--text-secondary)] list-disc pl-4">
            {lesson.notes.map((note, idx) => (
              <li key={idx} className="leading-relaxed">
                {note}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Knowledge Check Quiz */}
      <section className="arena-card p-6 space-y-5">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-sky-600 dark:text-sky-400" />
          <h3 className="text-base font-semibold text-[var(--text-primary)]">Knowledge Check</h3>
        </div>

        <div className="space-y-5">
          {lesson.quiz.map((q, qIndex) => {
            const picked = selectedAnswers[q.id];
            const isChecked = checkedQuiz[q.id];
            const isRight = picked === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-md border border-[var(--border-subtle)] p-4 space-y-3"
              >
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  {qIndex + 1}. {q.prompt}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, oIdx) => {
                    const isSelected = picked === oIdx;
                    let optionStyle =
                      'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]';
                    if (isChecked) {
                      if (oIdx === q.correctIndex) {
                        optionStyle =
                          'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/30';
                      } else if (isSelected && oIdx !== q.correctIndex) {
                        optionStyle = 'border-red-500 bg-red-50/70 dark:bg-red-950/30';
                      }
                    } else if (isSelected) {
                      optionStyle = 'border-sky-600 bg-sky-50/60 dark:bg-sky-950/30';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => {
                          if (!isChecked) {
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                          }
                        }}
                        className={`w-full text-left px-3.5 py-2.5 rounded-md border text-sm transition-colors ${optionStyle}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3">
                  {!isChecked ? (
                    <button
                      type="button"
                      disabled={picked === undefined}
                      onClick={() =>
                        setCheckedQuiz((prev) => ({ ...prev, [q.id]: true }))
                      }
                      className="arena-btn-secondary text-xs py-1.5 px-3"
                    >
                      Check Answer
                    </button>
                  ) : (
                    <div
                      className={`text-xs rounded-md p-2.5 w-full ${
                        isRight
                          ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'bg-red-50 text-red-800 dark:bg-red-950/40 dark:text-red-300'
                      }`}
                    >
                      <strong>{isRight ? 'Correct: ' : 'Not quite: '}</strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Completion & Lesson Navigation Footer */}
      {completionNotice && (
        <div className="rounded-md border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-300">
          {completionNotice}
        </div>
      )}

      <footer className="arena-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {prevLesson ? (
            <button
              type="button"
              onClick={() => navigate(`/learn/${prevLesson.language}/${prevLesson.id}`)}
              className="arena-btn-secondary w-full sm:w-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>
          ) : (
            <span className="text-xs text-[var(--text-tertiary)] px-2">Start of track</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleComplete}
          className={isCompleted ? 'arena-btn-secondary w-full sm:w-auto' : 'arena-btn-primary w-full sm:w-auto'}
        >
          <CheckCircle2 className="w-4 h-4" />
          {isCompleted ? 'Completed' : `Mark as Completed (+${lesson.xpReward} XP)`}
        </button>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {nextLesson ? (
            <button
              type="button"
              onClick={() => navigate(`/learn/${nextLesson.language}/${nextLesson.id}`)}
              className="arena-btn-secondary w-full sm:w-auto"
            >
              Next Lesson
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <Link to="/practice" className="arena-btn-secondary w-full sm:w-auto">
              Practice Arena
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
};
