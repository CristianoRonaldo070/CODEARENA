import { describe, expect, it } from 'vitest';
import {
  createDefaultProgress,
  exportProgressJson,
  parseImportedProgressJson,
  STORAGE_VERSION,
} from '../storage';

describe('Storage & JSON Backup Validation', () => {
  it('round-trips exported progress JSON cleanly', () => {
    const progress = createDefaultProgress();
    progress.xp = 240;
    progress.completedLessons = ['python-intro', 'java-intro'];
    progress.settings.theme = 'dark';

    const json = exportProgressJson(progress);
    const parsed = parseImportedProgressJson(json);

    expect(parsed.valid).toBe(true);
    expect(parsed.data?.xp).toBe(240);
    expect(parsed.data?.completedLessons).toEqual(['python-intro', 'java-intro']);
    expect(parsed.data?.settings.theme).toBe('dark');
  });

  it('rejects malformed JSON and unsupported storageVersion', () => {
    expect(parseImportedProgressJson('{not-valid').valid).toBe(false);

    const wrongVersion = JSON.stringify({
      storageVersion: STORAGE_VERSION + 99,
      xp: 100,
      completedLessons: [],
    });
    const res = parseImportedProgressJson(wrongVersion);
    expect(res.valid).toBe(false);
    expect(res.error).toContain('Unsupported storage version');
  });

  it('rejects negative XP or invalid completedLessons', () => {
    const badXp = JSON.stringify({
      storageVersion: STORAGE_VERSION,
      xp: -10,
      completedLessons: [],
    });
    expect(parseImportedProgressJson(badXp).valid).toBe(false);

    const badLessons = JSON.stringify({
      storageVersion: STORAGE_VERSION,
      xp: 10,
      completedLessons: 'not-an-array',
    });
    expect(parseImportedProgressJson(badLessons).valid).toBe(false);
  });
});
