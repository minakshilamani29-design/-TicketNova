import { type LucideIcon, SearchX } from 'lucide-react';
import { type ReactNode } from 'react';
import { Button } from './Button';

interface Props {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  onAction?: () => void;
  actionLabel?: string;
}

export function EmptyState({ icon: Icon = SearchX, title, description, action, onAction, actionLabel = 'Reset filters' }: Props) {
  return (
    <div className="glass flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 text-violet-400 ring-1 ring-white/10">
        <Icon className="h-8 w-8" />
      </div>
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>}
      {(action || onAction) && (
        <div className="mt-6">{action ?? <Button variant="outline" onClick={onAction}>{actionLabel}</Button>}</div>
      )}
    </div>
  );
}
