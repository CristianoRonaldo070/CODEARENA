import {
  ExecutionResponse,
  ExecutionStatusResponse,
  LanguageId,
  MentorChatMessage,
  MentorStatusResponse,
} from '../types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';

function buildUrl(path: string): string {
  return `${API_BASE_URL}${path}`;
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(buildUrl(path), {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const detail =
        data && typeof data === 'object' && 'detail' in data
          ? String((data as { detail: unknown }).detail)
          : `Request failed with status ${response.status}`;
      throw new Error(detail);
    }

    return data as T;
  } finally {
    window.clearTimeout(timeout);
  }
}

export async function checkBackendHealth(): Promise<{ status: string; service: string }> {
  return fetchJson<{ status: string; service: string }>('/api/health');
}

export async function getExecutionStatus(): Promise<ExecutionStatusResponse> {
  return fetchJson<ExecutionStatusResponse>('/api/execution/status');
}

export async function executeCode(payload: {
  language: LanguageId;
  code: string;
  stdin?: string;
}): Promise<ExecutionResponse> {
  return fetchJson<ExecutionResponse>('/api/execute', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getMentorStatus(): Promise<MentorStatusResponse> {
  return fetchJson<MentorStatusResponse>('/api/mentor/status');
}

export async function sendMentorMessage(payload: {
  message: string;
  history: Pick<MentorChatMessage, 'role' | 'content'>[];
  context?: string;
}): Promise<{ reply: string; model: string }> {
  return fetchJson<{ reply: string; model: string }>('/api/mentor/chat', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
