import { Ticket } from 'lucide-react';

export function Logo({ compact = false, animated = false }: { compact?: boolean; animated?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className={`relative flex items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-400 text-white shadow-glow ${animated ? 'animate-pulse' : ''}`}>
        <Ticket className="h-5 w-5 -rotate-12" strokeWidth={2.4} />
        <span className="absolute -inset-1 -z-10 rounded-2xl bg-gradient-to-br from-violet-500/40 to-cyan-400/40 blur-md" />
      </span>
      {!compact && (
        <span className="text-lg font-extrabold tracking-tight">
          <span className="text-slate-900 dark:text-white">Ticket</span>
          <span className="gradient-text">Nova</span>
        </span>
      )}
    </span>
  );
}
