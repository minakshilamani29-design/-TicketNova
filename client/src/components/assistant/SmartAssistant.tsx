import { motion } from 'framer-motion';
import {
  ArrowRight, Bot, CalendarDays, Film, FlaskConical, Plane, Send, Sparkles, Ticket, Train, Bus,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCatalog } from '../../context/CatalogContext';
import { api } from '../../lib/api';
import { currency } from '../../lib/format';
import type { AssistantAnswer, AssistantResult, Category } from '../../types';
import { answerQuery, ASSISTANT_SUGGESTIONS } from '../../../../shared/assistantEngine.js';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  answer?: AssistantAnswer;
  /** 'api' = answered by TicketNova backend; 'local' = computed on-device as a fallback. Neither is live provider inventory. */
  source?: 'api' | 'local';
  time: string;
}

const categoryIcons: Record<Category, typeof Film> = {
  movie: Film, flight: Plane, train: Train, bus: Bus, event: CalendarDays,
};

const now = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const INITIAL_MESSAGE: Message = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi! I am Nova, your Smart Search Assistant. Tell me what you feel like doing — “cheapest flights from Delhi to Mumbai”, “sci-fi movies in Mumbai”, or “concerts in Bengaluru”. I will search our preview catalog and point you to the right page.',
  time: now(),
};

export function SmartAssistant({ compact = false }: { compact?: boolean }) {
  const { catalog } = useCatalog();
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy]);

  const ask = async (raw: string) => {
    const query = raw.trim();
    if (!query || busy) return;
    setInput('');
    setMessages((prev) => [...prev, { id: uid(), role: 'user', text: query, time: now() }]);
    setBusy(true);
    try {
      let answer: AssistantAnswer;
      let source: 'api' | 'local';
      try {
        answer = await api.post<AssistantAnswer>('assistant/query', { query });
        source = 'api';
      } catch {
        answer = answerQuery(catalog, query);
        source = 'local';
      }
      setMessages((prev) => [...prev, {
        id: uid(), role: 'assistant', text: answer.reply, answer, source, time: now(),
      }]);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(input);
  };

  return (
    <div className={`glass-strong flex flex-col overflow-hidden rounded-3xl ${compact ? 'h-[520px]' : 'h-[640px]'}`}>
      <div className="flex items-center justify-between gap-3 border-b border-slate-200/70 bg-gradient-to-r from-violet-600/20 via-purple-600/10 to-cyan-500/15 px-5 py-4 dark:border-white/10">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-glow">
            <Bot className="h-5 w-5" />
          </span>
          <div>
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900 dark:text-white">
              Nova Assistant <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Natural-language discovery · preview catalog</p>
          </div>
        </div>
        <span className="hidden items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold text-amber-700 sm:inline-flex dark:text-amber-300">
          <FlaskConical className="h-3 w-3" /> Preview
        </span>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[92%] space-y-3 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user'
                  ? 'rounded-br-sm bg-gradient-to-br from-violet-600 to-indigo-600 text-white'
                  : 'rounded-bl-sm border border-slate-200/70 bg-white/80 text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200'
              }`}>
                <p>{msg.text}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  {msg.source && (
                    <span
                      data-testid="assistant-source"
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        msg.source === 'api'
                          ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                          : 'bg-slate-500/15 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {msg.source === 'api' ? 'Backend API · preview catalog' : 'Local suggestion · offline fallback'}
                    </span>
                  )}
                  <p className={`text-[10px] ${msg.role === 'user' ? 'text-white/60' : 'text-slate-400'}`}>{msg.time}</p>
                </div>
              </div>

              {msg.answer && (
                <div className="space-y-2">
                  {msg.answer.results.map((r: AssistantResult) => {
                    const Icon = categoryIcons[r.category] || Ticket;
                    return (
                      <Link
                        key={`${r.category}-${r.id}`}
                        to={r.to}
                        className="glass group flex items-center gap-3 rounded-2xl p-3 transition hover:border-violet-400/40"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-500 dark:text-violet-300">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-900 group-hover:text-violet-600 dark:text-white dark:group-hover:text-violet-300">{r.title}</p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{r.subtitle}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-xs font-extrabold text-violet-600 dark:text-cyan-300">{currency(r.price)}</p>
                          <p className="text-[10px] text-slate-400">{r.badge}</p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-violet-400" />
                      </Link>
                    );
                  })}
                  {msg.answer.suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {msg.answer.suggestions.map((s) => (
                        <Link key={s.to + s.label} to={s.to} className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold text-violet-700 transition hover:bg-violet-500/20 dark:text-violet-300">
                          {s.label} →
                        </Link>
                      ))}
                    </div>
                  )}
                  <p className="flex items-center gap-1.5 text-[10px] text-amber-600 dark:text-amber-400">
                    <FlaskConical className="h-3 w-3 shrink-0" /> {msg.answer.notice}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ))}

        {busy && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="flex gap-1">
              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-cyan-400 [animation-delay:120ms]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400 [animation-delay:240ms]" />
            </span>
            Searching preview catalog…
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-slate-200/70 px-4 py-3 dark:border-white/10 sm:px-5">
        <div className="mb-2.5 flex gap-1.5 overflow-x-auto pb-1">
          {ASSISTANT_SUGGESTIONS.slice(0, compact ? 4 : 7).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => ask(s)}
              className="shrink-0 rounded-full border border-slate-200 bg-white/60 px-3 py-1 text-[11px] font-medium text-slate-600 transition hover:border-violet-400/50 hover:text-violet-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:text-violet-300"
            >
              {s}
            </button>
          ))}
        </div>
        <form onSubmit={submit} className="flex gap-2">
          <label htmlFor="assistant-input" className="sr-only">Ask Nova Assistant</label>
          <input
            id="assistant-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about routes, movies, events or refunds…"
            className="input flex-1 !py-2.5"
            maxLength={500}
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="btn-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white disabled:opacity-50"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
