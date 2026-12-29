import { Download } from 'lucide-react';
import type { Booking } from '../../types';
import { downloadTicketPreview } from '../../lib/ticketPreview';

export function DownloadTicketButton({ booking, label = 'Download ticket preview' }: { booking: Booking; label?: string }) {
  return (
    <button
      type="button"
      onClick={() => downloadTicketPreview(booking)}
      className="inline-flex items-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/10 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-500/20 dark:text-violet-200"
    >
      <Download className="h-4 w-4" /> {label}
    </button>
  );
}
