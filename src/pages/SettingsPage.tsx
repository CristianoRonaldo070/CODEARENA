import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Info,
  RotateCcw,
  Trash2,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { AnimationPreference, FontSizeMode, LanguageId, ThemeMode } from '../types';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { STORAGE_VERSION } from '../services/storage';
import { BrandLogo } from '../components/common/BrandLogo';

export const SettingsPage: React.FC = () => {
  const {
    progress,
    updateSettings,
    exportProgress,
    importProgress,
    resetProgressKeepSettings,
    clearAllLocalData,
  } = useProgress();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusBanner, setStatusBanner] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [confirmAction, setConfirmAction] = useState<'reset' | 'clear' | null>(null);

  const handleExport = () => {
    const json = exportProgress();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `codearnea-backup-v${STORAGE_VERSION}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusBanner({
      type: 'success',
      text: 'Progress backup exported as JSON.',
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importProgress(text);
      if (result.valid) {
        setStatusBanner({
          type: 'success',
          text: 'Backup validated and progress restored successfully.',
        });
      } else {
        setStatusBanner({
          type: 'error',
          text: result.error ?? 'Failed to validate backup file.',
        });
      }
    } catch {
      setStatusBanner({
        type: 'error',
        text: 'Could not read the selected file.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {statusBanner && (
        <div
          role="status"
          className={`rounded-md border px-4 py-3 text-sm flex items-center gap-2 ${
            statusBanner.type === 'success'
              ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
              : 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300'
          }`}
        >
          {statusBanner.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* Profile & Preferences */}
      <section className="arena-card p-6 space-y-5">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Appearance & Learning Preferences
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            All preferences are persisted automatically in your browser’s LocalStorage.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="learner-name"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Display Name
            </label>
            <input
              id="learner-name"
              type="text"
              maxLength={32}
              value={progress.settings.learnerName}
              onChange={(e) => updateSettings({ learnerName: e.target.value })}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="default-language"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Default Programming Language
            </label>
            <select
              id="default-language"
              value={progress.settings.defaultLanguage}
              onChange={(e) => updateSettings({ defaultLanguage: e.target.value as LanguageId })}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="python">Python</option>
              <option value="java">Java</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
              <option value="javascript">JavaScript</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="theme-select"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Theme Mode
            </label>
            <select
              id="theme-select"
              value={progress.settings.theme}
              onChange={(e) => updateSettings({ theme: e.target.value as ThemeMode })}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="light">Light Mode (Default)</option>
              <option value="dark">Dark Mode</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="font-size-select"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Interface Font Size
            </label>
            <select
              id="font-size-select"
              value={progress.settings.fontSize}
              onChange={(e) => updateSettings({ fontSize: e.target.value as FontSizeMode })}
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="sm">Compact</option>
              <option value="md">Standard (Default)</option>
              <option value="lg">Large</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="animation-pref"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Animation Preference
            </label>
            <select
              id="animation-pref"
              value={progress.settings.animationPreference}
              onChange={(e) =>
                updateSettings({ animationPreference: e.target.value as AnimationPreference })
              }
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              <option value="full">Smooth Transitions</option>
              <option value="reduced">Reduced Motion</option>
            </select>
          </div>
        </div>
      </section>

      {/* Backup & Restore */}
      <section className="arena-card p-6 space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Backup & Restore (JSON)
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Export your XP, completed lessons, practice attempts, and badges as a portable JSON file, or restore a previous backup (Schema v{STORAGE_VERSION}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleExport} className="arena-btn-primary">
            <Download className="w-4 h-4" />
            Export Progress (.json)
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Import progress JSON file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="arena-btn-secondary"
          >
            <Upload className="w-4 h-4" />
            Import Progress (.json)
          </button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="arena-card p-6 space-y-4 border-red-200 dark:border-red-900/60">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Data Management</h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Resetting or clearing local data cannot be undone unless you exported a JSON backup first.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="arena-btn-secondary text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Progress
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center justify-center gap-2 rounded-md border border-red-300 dark:border-red-800 px-3.5 py-2 text-sm font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Local Data
          </button>
        </div>
      </section>

      {/* About CODEARENA */}
      <section className="arena-card p-6 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <BrandLogo />
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
            v1.0.0 • Schema v{STORAGE_VERSION}
          </span>
        </div>
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed flex items-start gap-2 pt-1">
          <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
          <span>
            CODEARENA is a local-first interactive programming education platform. Your learning progress is stored privately in browser LocalStorage with zero external databases, and optional code execution is disabled by default unless a secure isolated Docker runner is explicitly configured.
          </span>
        </p>
      </section>

      <ConfirmDialog
        open={confirmAction !== null}
        destructive={true}
        title={
          confirmAction === 'clear'
            ? 'Clear All Local Data?'
            : 'Reset Learning Progress?'
        }
        description={
          confirmAction === 'clear'
            ? 'This will erase all XP, completed lessons, practice records, achievements, and restore default settings.'
            : 'This will reset your XP, lessons, practice attempts, and achievements to zero while keeping your display and theme settings.'
        }
        confirmLabel={confirmAction === 'clear' ? 'Clear Everything' : 'Reset Progress'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction === 'clear') {
            clearAllLocalData();
            setStatusBanner({
              type: 'success',
              text: 'All local CODEARENA data has been cleared.',
            });
          } else {
            resetProgressKeepSettings();
            setStatusBanner({
              type: 'success',
              text: 'Learning progress reset. Preferences preserved.',
            });
          }
          setConfirmAction(null);
        }}
      />
    </div>
  );
};
