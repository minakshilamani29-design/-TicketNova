import { Armchair, BedDouble, Check, X } from 'lucide-react';

export type SeatLayout = 'cinema' | 'sleeper' | 'seater';

interface Props {
  layout: SeatLayout;
  bookedSeats: string[];
  selectedSeats: string[];
  onToggle: (seat: string) => void;
  maxSeats?: number;
  pricePerSeat?: number;
}

interface SeatGroup {
  label: string;
  seats: string[];
  aisleAfter?: number;
}

function buildGroups(layout: SeatLayout): SeatGroup[] {
  if (layout === 'cinema') {
    return ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((row) => ({
      label: row,
      seats: Array.from({ length: 10 }, (_, c) => `${row}${c + 1}`),
      aisleAfter: 5,
    }));
  }
  if (layout === 'sleeper') {
    return [
      { label: 'Lower', seats: Array.from({ length: 8 }, (_, c) => `L${c + 1}`), aisleAfter: 4 },
      { label: 'Upper', seats: Array.from({ length: 8 }, (_, c) => `U${c + 1}`), aisleAfter: 4 },
    ];
  }
  return Array.from({ length: 10 }, (_, r) => ({
    label: `R${r + 1}`,
    seats: Array.from({ length: 4 }, (_, c) => `S${r * 4 + c + 1}`),
    aisleAfter: 2,
  }));
}

export function SeatMap({ layout, bookedSeats, selectedSeats, onToggle, maxSeats = 10, pricePerSeat }: Props) {
  const booked = new Set(bookedSeats);
  const selected = new Set(selectedSeats);
  const groups = buildGroups(layout);
  const Icon = layout === 'sleeper' ? BedDouble : Armchair;
  const isCinema = layout === 'cinema';

  return (
    <div className="glass rounded-3xl p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Choose your seats</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Simulated live availability · select up to {maxSeats} seats
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded border border-slate-300 bg-white dark:border-white/20 dark:bg-white/5" /> Available</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded bg-gradient-to-br from-violet-500 to-cyan-400" /> Selected</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded bg-slate-300 dark:bg-white/15" /> Booked</span>
        </div>
      </div>

      {isCinema && (
        <div className="mx-auto mb-8 w-3/4 rounded-t-[100%] border-t-4 border-x border-nova-cyan/40 bg-gradient-to-b from-nova-cyan/15 to-transparent py-2 text-center text-[10px] font-bold uppercase tracking-[0.35em] text-cyan-300/80">
          Screen
        </div>
      )}

      <div className="space-y-3 overflow-x-auto pb-2">
        {groups.map((group) => (
          <div key={group.label} className="flex min-w-max items-center justify-center gap-2 sm:gap-3">
            {!isCinema && (
              <span className="w-12 shrink-0 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </span>
            )}
            {isCinema && (
              <span className="w-6 shrink-0 text-center text-xs font-bold text-slate-400">{group.label}</span>
            )}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {group.seats.map((seat, idx) => {
                const isBooked = booked.has(seat);
                const isSelected = selected.has(seat);
                const disabled = isBooked || (!isSelected && selectedSeats.length >= maxSeats);
                return (
                  <div key={seat} className="flex items-center">
                    <button
                      type="button"
                      disabled={isBooked}
                      onClick={() => onToggle(seat)}
                      aria-pressed={isSelected}
                      aria-label={`Seat ${seat}, ${isBooked ? 'booked' : isSelected ? 'selected' : 'available'}${pricePerSeat ? `, ${pricePerSeat} rupees` : ''}`}
                      title={`${seat} · ${isBooked ? 'Booked' : isSelected ? 'Selected' : `Available${pricePerSeat ? ` · ₹${pricePerSeat}` : ''}`}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg border text-[10px] font-bold transition-all sm:h-9 sm:w-9 ${
                        isBooked
                          ? 'cursor-not-allowed border-transparent bg-slate-300 text-slate-500 dark:bg-white/10 dark:text-slate-600'
                          : isSelected
                            ? 'scale-105 border-transparent bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-glow'
                            : disabled
                              ? 'border-slate-200 bg-white/50 text-slate-400 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-600'
                              : 'border-slate-300 bg-white text-slate-700 hover:-translate-y-0.5 hover:border-violet-500 hover:text-violet-600 dark:border-white/20 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-violet-400 dark:hover:text-white'
                      }`}
                    >
                      {isSelected ? <Check className="h-3.5 w-3.5" /> : isBooked ? <X className="h-3 w-3" /> : <Icon className="h-3.5 w-3.5" />}
                    </button>
                    {group.aisleAfter === idx + 1 && <span className="mx-2 w-3 sm:mx-3" aria-hidden="true" />}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4 text-xs dark:border-white/10">
        <span className="text-slate-500 dark:text-slate-400">
          Selected: <strong className="text-slate-900 dark:text-white">{selectedSeats.length ? selectedSeats.join(', ') : 'None'}</strong>
        </span>
        {pricePerSeat !== undefined && (
          <span className="font-semibold text-violet-600 dark:text-violet-300">
            {selectedSeats.length} × ₹{pricePerSeat} = ₹{selectedSeats.length * pricePerSeat}
          </span>
        )}
      </div>
    </div>
  );
}
