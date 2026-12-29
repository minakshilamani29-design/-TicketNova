import { createContext, useContext, useState, type ReactNode } from 'react';
import type { BookingDraft } from '../types';

const DRAFT_KEY = 'ticketnova_booking_draft';

interface BookingValue {
  draft: BookingDraft | null;
  setDraft: (draft: BookingDraft) => void;
  clearDraft: () => void;
}
const BookingContext = createContext<BookingValue | null>(null);

function readDraft(): BookingDraft | null {
  try {
    const v = sessionStorage.getItem(DRAFT_KEY);
    return v ? (JSON.parse(v) as BookingDraft) : null;
  } catch {
    return null;
  }
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraftState] = useState<BookingDraft | null>(readDraft);

  const setDraft = (next: BookingDraft) => {
    setDraftState(next);
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const clearDraft = () => {
    setDraftState(null);
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
  };

  return <BookingContext.Provider value={{ draft, setDraft, clearDraft }}>{children}</BookingContext.Provider>;
}

export const useBookingDraft = () => {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBookingDraft must be used inside BookingProvider');
  return ctx;
};
