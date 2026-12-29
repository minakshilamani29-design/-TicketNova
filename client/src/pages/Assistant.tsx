import { Bot, FlaskConical, Sparkles } from 'lucide-react';
import { SmartAssistant } from '../components/assistant/SmartAssistant';

export function Assistant() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-7 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-violet-300">
          <Sparkles className="h-3.5 w-3.5" /> Smart Search Assistant
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Ask Nova anything about your next plan
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
          Describe a route, mood, genre, city or budget in plain language. Nova finds matching preview listings
          and takes you straight to the right filters and booking page.
        </p>
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-3 py-1 text-[11px] font-medium text-amber-700 dark:text-amber-300">
          <FlaskConical className="h-3.5 w-3.5" /> Searches simulated preview inventory — not live provider availability
        </p>
      </div>
      <SmartAssistant />
      <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Bot className="h-4 w-4 text-violet-400" /> Powered by TicketNova deterministic catalog search · no personal data leaves your session
      </div>
    </div>
  );
}
