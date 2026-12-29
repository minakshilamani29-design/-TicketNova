import { Heart } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import type { Category } from '../../types';

interface Props {
  category: Category;
  itemId: string;
  title: string;
  subtitle?: string;
  image?: string;
  meta?: Record<string, string>;
  className?: string;
}

export function FavouriteButton({ category, itemId, title, subtitle = '', image = '', meta, className = '' }: Props) {
  const { user } = useAuth();
  const { isFavourite, toggleFavourite } = useWorkspace();
  const { success, error, info } = useToast();
  const [busy, setBusy] = useState(false);
  const active = isFavourite(category, itemId);

  const onClick = async (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      info('Sign in to save favourites to your dashboard.');
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const added = await toggleFavourite({ category, itemId, title, subtitle, image, meta });
      success(added ? 'Saved to favourites' : 'Removed from favourites');
    } catch (err) {
      error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      aria-label={active ? `Remove ${title} from favourites` : `Save ${title} to favourites`}
      aria-pressed={active}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border transition ${
        active
          ? 'border-rose-400/40 bg-rose-500/15 text-rose-500'
          : 'border-white/15 bg-midnight-950/50 text-white/80 backdrop-blur hover:border-rose-400/40 hover:text-rose-400'
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${active ? 'fill-current' : ''}`} />
    </button>
  );
}
