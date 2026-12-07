import { CodingTestCase, LanguageId } from '../types';
import { runPythonInSandbox } from './pythonInterpreter';

export interface SandboxTestCaseOutcome {
  id: string;
  label: string;
  passed: boolean;
  expected: unknown;
  actual: unknown;
  error?: string;
  isHidden?: boolean;
}

export interface SandboxRunOutcome {
  success: boolean;
  stdout: string;
  stderr: string;
  executionTimeMs: number;
  testOutcomes?: SandboxTestCaseOutcome[];
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
  }
  if (
    a &&
    b &&
    typeof a === 'object' &&
    typeof b === 'object' &&
    !Array.isArray(a) &&
    !Array.isArray(b)
  ) {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return (
      ka.length === kb.length &&
      ka.every((k) => deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
    );
  }
  return false;
}

function formatConsoleArg(arg: unknown): string {
  if (typeof arg === 'string') return arg;
  try {
    return JSON.stringify(arg);
  } catch {
    return String(arg);
  }
}

async function runJsInWorker(
  code: string,
  functionName?: string,
  testCases?: CodingTestCase[]
): Promise<SandboxRunOutcome> {
  const start = performance.now();

  // Fallback for test environments (jsdom) where Web Workers do not exist
  if (typeof Worker === 'undefined' || typeof URL.createObjectURL !== 'function') {
    const logs: string[] = [];
    const mockConsole = {
      log: (...args: unknown[]) => logs.push(args.map(formatConsoleArg).join(' ')),
      warn: (...args: unknown[]) => logs.push(args.map(formatConsoleArg).join(' ')),
      error: (...args: unknown[]) => logs.push(args.map(formatConsoleArg).join(' ')),
    };

    try {
      const fnWrapper = new Function(
        'console',
        `"use strict";\n${code}\nreturn typeof ${functionName ?? '__none__'} === 'function' ? ${functionName ?? '__none__'} : null;`
      );
      const targetFn = fnWrapper(mockConsole) as ((...args: unknown[]) => unknown) | null;
      const elapsed = Math.round(performance.now() - start);

      if (functionName && testCases) {
        if (!targetFn) {
          return {
            success: false,
            stdout: logs.join('\n'),
            stderr: `Function '${functionName}' is not defined.`,
            executionTimeMs: elapsed,
          };
        }
        const outcomes: SandboxTestCaseOutcome[] = testCases.map((tc) => {
          try {
            const argsClone = JSON.parse(JSON.stringify(tc.args)) as unknown[];
            const actual = targetFn(...argsClone);
            return {
              id: tc.id,
              label: tc.label,
              passed: deepEqual(actual, tc.expected),
              expected: tc.expected,
              actual,
              isHidden: tc.isHidden,
            };
          } catch (err) {
            return {
              id: tc.id,
              label: tc.label,
              passed: false,
              expected: tc.expected,
              actual: null,
              error: err instanceof Error ? err.message : 'Runtime error',
              isHidden: tc.isHidden,
            };
          }
        });
        return {
          success: outcomes.every((o) => o.passed),
          stdout: logs.join('\n'),
          stderr: '',
          executionTimeMs: Math.round(performance.now() - start),
          testOutcomes: outcomes,
        };
      }

      return {
        success: true,
        stdout: logs.join('\n'),
        stderr: '',
        executionTimeMs: elapsed,
      };
    } catch (err) {
      return {
        success: false,
        stdout: logs.join('\n'),
        stderr: err instanceof Error ? err.message : 'JavaScript execution error',
        executionTimeMs: Math.round(performance.now() - start),
      };
    }
  }

  return new Promise<SandboxRunOutcome>((resolve) => {
    const workerSource = `
      self.fetch = undefined;
      self.XMLHttpRequest = undefined;
      self.WebSocket = undefined;
      self.importScripts = undefined;

      function deepEqual(a, b) {
        if (a === b) return true;
        if (Array.isArray(a) && Array.isArray(b)) {
          return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
        }
        if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
          const ka = Object.keys(a), kb = Object.keys(b);
          return ka.length === kb.length && ka.every((k) => deepEqual(a[k], b[k]));
        }
        return false;
      }

      self.onmessage = function(e) {
        const { code, functionName, testCases } = e.data;
        const logs = [];
        const console = {
          log: (...args) => logs.push(args.map((a) => typeof a === 'string' ? a : JSON.stringify(a)).join(' ')),
          warn: (...args) => logs.push(args.map((a) => typeof a === 'string' ? a : JSON.stringify(a)).join(' ')),
          error: (...args) => logs.push(args.map((a) => typeof a === 'string' ? a : JSON.stringify(a)).join(' ')),
        };

        try {
          const runner = new Function(
            'console',
            '"use strict";\\n' + code + '\\nreturn (typeof ' + (functionName || '__none__') + ' === "function") ? ' + (functionName || '__none__') + ' : null;'
          );
          const fn = runner(console);

          if (functionName && Array.isArray(testCases)) {
            if (!fn) {
              self.postMessage({
                success: false,
                stdout: logs.join('\\n'),
                stderr: "Function '" + functionName + "' is not defined.",
              });
              return;
            }
            const outcomes = testCases.map((tc) => {
              try {
                const clonedArgs = JSON.parse(JSON.stringify(tc.args));
                const actual = fn(...clonedArgs);
                return {
                  id: tc.id,
                  label: tc.label,
                  passed: deepEqual(actual, tc.expected),
                  expected: tc.expected,
                  actual: actual === undefined ? null : actual,
                  isHidden: tc.isHidden,
                };
              } catch (err) {
                return {
                  id: tc.id,
                  label: tc.label,
                  passed: false,
                  expected: tc.expected,
                  actual: null,
                  error: err && err.message ? err.message : 'Runtime error',
                  isHidden: tc.isHidden,
                };
              }
            });
            self.postMessage({
              success: outcomes.every((o) => o.passed),
              stdout: logs.join('\\n'),
              stderr: '',
              testOutcomes: outcomes,
            });
            return;
          }

          self.postMessage({
            success: true,
            stdout: logs.join('\\n'),
            stderr: '',
          });
        } catch (err) {
          self.postMessage({
            success: false,
            stdout: logs.join('\\n'),
            stderr: err && err.message ? err.message : 'JavaScript execution error',
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    const worker = new Worker(blobUrl);

    const timer = window.setTimeout(() => {
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
      resolve({
        success: false,
        stdout: '',
        stderr: 'Execution timed out after 2000ms. Check for infinite loops.',
        executionTimeMs: 2000,
      });
    }, 2000);

    worker.onmessage = (event) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
      resolve({
        ...event.data,
        executionTimeMs: Math.round(performance.now() - start),
      });
    };

    worker.onerror = (err) => {
      window.clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(blobUrl);
      resolve({
        success: false,
        stdout: '',
        stderr: err.message || 'Worker execution failed.',
        executionTimeMs: Math.round(performance.now() - start),
      });
    };

    worker.postMessage({ code, functionName, testCases });
  });
}

export function supportsBrowserSandbox(language: LanguageId): boolean {
  return language === 'python' || language === 'javascript';
}

export async function runInBrowserSandbox(params: {
  language: LanguageId;
  code: string;
  functionName?: string;
  testCases?: CodingTestCase[];
}): Promise<SandboxRunOutcome> {
  const start = performance.now();

  if (params.language === 'javascript') {
    return runJsInWorker(params.code, params.functionName, params.testCases);
  }

  if (params.language === 'python') {
    const res = runPythonInSandbox({
      code: params.code,
      functionName: params.functionName,
      testCases: params.testCases,
    });
    const elapsed = Math.round(performance.now() - start);
    const testOutcomes: SandboxTestCaseOutcome[] | undefined =
      res.testResults && params.testCases
        ? params.testCases.map((tc, idx) => ({
            id: tc.id,
            label: tc.label,
            passed: res.testResults![idx]?.passed ?? false,
            expected: tc.expected,
            actual: res.testResults![idx]?.actual ?? null,
            error: res.testResults![idx]?.error,
            isHidden: tc.isHidden,
          }))
        : undefined;

    return {
      success: res.success,
      stdout: res.stdout,
      stderr: res.stderr,
      executionTimeMs: elapsed,
      testOutcomes,
    };
  }

  return {
    success: false,
    stdout: '',
    stderr: `${params.language.toUpperCase()} requires Docker sandbox execution on the backend.`,
    executionTimeMs: 0,
  };
}
