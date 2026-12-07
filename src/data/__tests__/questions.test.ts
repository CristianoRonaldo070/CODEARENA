import { describe, expect, it } from 'vitest';
import { PRACTICE_QUESTIONS } from '../questions';
import { ALL_LESSONS, LEARNING_PATHS } from '../learningPaths';

describe('Educational Content Integrity', () => {
  it('contains at least 30 verified practice questions with unique IDs and valid answers', () => {
    expect(PRACTICE_QUESTIONS.length).toBeGreaterThanOrEqual(30);
    const ids = new Set<string>();
    for (const q of PRACTICE_QUESTIONS) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      expect(q.explanation.trim().length).toBeGreaterThan(10);
      if (q.type === 'arrange_code') {
        expect(q.arrangeLines?.length).toBeGreaterThan(1);
        expect(q.correctOrder?.length).toBe(q.arrangeLines?.length);
      } else {
        expect(q.options?.length).toBeGreaterThanOrEqual(2);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex!).toBeLessThan(q.options!.length);
      }
    }
  });

  it('covers all 5 required programming languages in Learning Paths', () => {
    const ids = LEARNING_PATHS.map((p) => p.id);
    expect(ids).toEqual(['java', 'python', 'c', 'cpp', 'javascript']);
    for (const path of LEARNING_PATHS) {
      const linkedLessons = path.roadmap.filter((r) => r.lessonId);
      expect(linkedLessons.length).toBeGreaterThanOrEqual(4);
      for (const item of linkedLessons) {
        expect(ALL_LESSONS.some((l) => l.id === item.lessonId)).toBe(true);
      }
    }
  });
});
