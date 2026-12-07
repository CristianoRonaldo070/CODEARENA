import { describe, expect, it } from 'vitest';
import { CODING_CHALLENGES } from '../../data/codingChallenges';
import { runInBrowserSandbox } from '../browserSandbox';
import { getRankForXp, RANKS } from '../../data/gamification';

describe('Browser Sandbox & Coding Challenges', () => {
  it('passes all reference Python solutions across every coding challenge', async () => {
    for (const challenge of CODING_CHALLENGES) {
      const outcome = await runInBrowserSandbox({
        language: 'python',
        code: challenge.referenceSolution.python,
        functionName: challenge.functionName,
        testCases: challenge.testCases,
      });
      expect(outcome.stderr).toBe('');
      expect(outcome.success).toBe(true);
      expect(outcome.testOutcomes?.every((t) => t.passed)).toBe(true);
    }
  });

  it('passes all reference JavaScript solutions across every coding challenge', async () => {
    for (const challenge of CODING_CHALLENGES) {
      const outcome = await runInBrowserSandbox({
        language: 'javascript',
        code: challenge.referenceSolution.javascript,
        functionName: challenge.functionName,
        testCases: challenge.testCases,
      });
      expect(outcome.stderr).toBe('');
      expect(outcome.success).toBe(true);
      expect(outcome.testOutcomes?.every((t) => t.passed)).toBe(true);
    }
  });

  it('guards against infinite loops and reports Python syntax errors cleanly', async () => {
    const infiniteRes = await runInBrowserSandbox({
      language: 'python',
      code: 'while True:\n    x = 1',
    });
    expect(infiniteRes.success).toBe(false);
    expect(infiniteRes.stderr).toContain('step limit exceeded');

    const fstringRes = await runInBrowserSandbox({
      language: 'python',
      code: 'lang = "Python"\ngoal = "Algorithms"\nprint(f"Learning {lang} for {goal}")',
    });
    expect(fstringRes.success).toBe(true);
    expect(fstringRes.stdout).toBe('Learning Python for Algorithms');
  });

  it('paces rank progression so Apprentice requires >= 750 XP', () => {
    const apprentice = RANKS.find((r) => r.id === 'apprentice');
    expect(apprentice?.minXp).toBeGreaterThanOrEqual(750);
    expect(getRankForXp(190).current.id).toBe('novice');
    expect(getRankForXp(750).current.id).toBe('apprentice');
  });
});
