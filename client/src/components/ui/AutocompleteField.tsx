import { MapPin } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';

export interface PlaceOption {
  label: string;
  code?: string;
  hint?: string;
}

interface Props {
  id: string;
  label: string;
  options: PlaceOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/** Accessible autocomplete for airports and railway stations (name + IATA/station code). */
export function AutocompleteField({ id, label, options, value, onChange, placeholder = 'Start typing…' }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => setQuery(value), [value]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 8);
    return options
      .filter((o) => `${o.label} ${o.code || ''} ${o.hint || ''}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [options, query]);

  const pick = (option: PlaceOption) => {
    onChange(option.label);
    setQuery(option.label);
    setOpen(false);
    setActive(0);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, Math.max(0, matches.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && open && matches[active]) {
      e.preventDefault();
      pick(matches[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-500" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          autoComplete="off"
          className="input pl-9"
          placeholder={placeholder}
          value={query}
          onFocus={() => { setOpen(true); setActive(0); }}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); setActive(0); }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            // Commit exact match on blur; otherwise restore the selected place.
            const exact = options.find((o) => o.label.toLowerCase() === query.trim().toLowerCase());
            if (exact) onChange(exact.label);
            else setQuery(value);
          }}
        />
      </div>
      {open && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          aria-label={`${label} suggestions`}
          className="glass-strong absolute z-40 mt-1.5 max-h-60 w-full overflow-y-auto rounded-2xl p-1.5 shadow-2xl"
        >
          {matches.length === 0 ? (
            <li className="px-3 py-2.5 text-xs text-slate-500 dark:text-slate-400">No matching airport or station in the preview catalog.</li>
          ) : matches.map((o, i) => (
            <li key={`${o.label}-${o.code || ''}`} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(o)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left text-sm transition ${
                  i === active ? 'bg-violet-500/12 text-violet-700 dark:text-violet-200' : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{o.label}</span>
                  {o.hint && <span className="block truncate text-[10px] text-slate-400">{o.hint}</span>}
                </span>
                {o.code && <span className="shrink-0 rounded-lg bg-slate-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-slate-600 dark:text-slate-300">{o.code}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
