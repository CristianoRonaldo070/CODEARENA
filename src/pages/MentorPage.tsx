import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { MentorChatMessage, MentorStatusResponse } from '../types';
import { getMentorStatus, sendMentorMessage } from '../services/api';

const SUGGESTED_PROMPTS = [
  'Explain Java inheritance.',
  'Teach me arrays from the beginning.',
  'Explain binary search step by step.',
  'Help me understand recursion.',
  'Give me practice questions about OOP.',
];

export const MentorPage: React.FC = () => {
  const [status, setStatus] = useState<MentorStatusResponse | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [backendOffline, setBackendOffline] = useState(false);

  const [messages, setMessages] = useState<MentorChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchStatus = async () => {
    setCheckingStatus(true);
    try {
      const res = await getMentorStatus();
      setStatus(res);
      setBackendOffline(false);
    } catch {
      setBackendOffline(true);
      setStatus(null);
    } finally {
      setCheckingStatus(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  useEffect(() => {
    if (typeof bottomRef.current?.scrollIntoView === 'function') {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, sending]);

  const isAvailable = Boolean(status?.enabled && status?.available);

  const handleSend = async (promptText?: string) => {
    const text = (promptText ?? input).trim();
    if (!text || sending || !isAvailable) return;

    const userMsg: MentorChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!promptText) setInput('');
    setError(null);
    setSending(true);

    try {
      const res = await sendMentorMessage({
        message: text,
        history: messages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
      });
      const assistantMsg: MentorChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to receive a response from the AI Mentor service.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header & Connection Status */}
      <header className="arena-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            <Bot className="w-4 h-4" />
            <span>Local Ollama Programming Mentor</span>
          </div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">AI Mentor</h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Ask conceptual questions, trace algorithms, or request practice exercises powered by your local Ollama model.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
              isAvailable
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                : 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isAvailable ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {checkingStatus
              ? 'Checking model...'
              : backendOffline
                ? 'Backend Offline'
                : isAvailable
                  ? `Connected (${status?.model})`
                  : 'Ollama Disabled / Unavailable'}
          </span>

          <button
            type="button"
            onClick={fetchStatus}
            disabled={checkingStatus}
            aria-label="Refresh AI Mentor status"
            className="arena-btn-secondary p-2"
          >
            <RefreshCw className={`w-4 h-4 ${checkingStatus ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Honest Availability Notice */}
      {!checkingStatus && !isAvailable && (
        <div className="arena-card p-4 border-l-4 border-l-amber-500 space-y-1.5">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            AI Mentor Model Not Connected
          </p>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {backendOffline
              ? 'The FastAPI backend is not reachable right now. Start the backend server and enable Ollama in backend/.env to chat with a local model. All other CODEARENA modules remain fully functional.'
              : status?.message ??
                'Ollama integration is disabled or no local model is running. Set OLLAMA_ENABLED=true in backend/.env and ensure Ollama is running locally.'}
          </p>
        </div>
      )}

      {/* Suggested Prompts */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--text-tertiary)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Suggested Prompts
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-red-600 dark:hover:text-red-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={!isAvailable || sending}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </section>

      {/* Chat Thread */}
      <section className="arena-card flex flex-col h-[420px]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4">
              <Bot className="w-8 h-8 text-[var(--text-tertiary)] mb-2" />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Start a programming session
              </p>
              <p className="text-xs text-[var(--text-secondary)] max-w-md mt-1">
                {isAvailable
                  ? 'Select one of the suggested prompts above or type your own programming question below.'
                  : 'Connect a local Ollama model in the backend to start chatting with AI Mentor.'}
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-md bg-navy-900 dark:bg-sky-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-lg px-3.5 py-2.5 text-sm whitespace-pre-wrap leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-navy-900 text-white dark:bg-sky-600'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-md bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4 text-[var(--text-secondary)]" />
                  </div>
                )}
              </div>
            ))
          )}

          {sending && (
            <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
              <span>AI Mentor is thinking...</span>
            </div>
          )}

          {error && (
            <div className="rounded-md border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 border-t border-[var(--border-subtle)] flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!isAvailable || sending}
            placeholder={
              isAvailable
                ? 'Ask a programming or algorithm question...'
                : 'AI Mentor unavailable until Ollama is connected...'
            }
            aria-label="Message AI Mentor"
            className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!isAvailable || sending || !input.trim()}
            className="arena-btn-primary"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </section>
    </div>
  );
};
