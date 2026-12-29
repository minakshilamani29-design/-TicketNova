import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Clock3,
  CreditCard,
  FileText,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Tag,
  Ticket,
  User,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckoutPriceBreakdown,
  DemoCheckout,
  LIVE_PAYMENTS_NOTICE,
  OrderReview,
  PaymentGatewayNotice,
  PaymentMethodSelector,
  demoCheckoutAdapter,
  loadPaymentPreference,
  savePaymentPreference,
  type PaymentMethodSelection,
} from '../components/payment';
import { BookingPageHeader } from '../components/ui/BookingPageHeader';
import { BookingProgress } from '../components/ui/BookingProgress';
import { Button } from '../components/ui/Button';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { useAuth } from '../context/AuthContext';
import { useBookingDraft } from '../context/BookingContext';
import { useToast } from '../context/ToastContext';
import { api, isDemoMode, onDemoModeChange, reconnectToBackend } from '../lib/api';
import { currency, formatDate } from '../lib/format';
import type { Booking, Coupon, Passenger } from '../types';

type CheckoutStep = 'selection' | 'review' | 'demo';

const STEPS: { id: CheckoutStep; label: string; shortLabel: string }[] = [
  { id: 'selection', label: 'Details & payment method', shortLabel: 'Method' },
  { id: 'review', label: 'Order review', shortLabel: 'Review' },
  { id: 'demo', label: 'Demo checkout', shortLabel: 'Demo' },
];

export function Checkout() {
  const { draft, clearDraft } = useBookingDraft();
  const { user } = useAuth();
  const { success, error } = useToast();
  const reduceMotion = useReducedMotion();

  const [step, setStep] = useState<CheckoutStep>('selection');
  const [passengers, setPassengers] = useState<Passenger[]>(() =>
    Array.from({ length: draft?.passengerCount || 1 }, (_, i) => ({
      name: i === 0 ? user?.name || '' : '',
      email: i === 0 ? user?.email || '' : '',
      phone: i === 0 ? user?.phone || '' : '',
    })),
  );
  const [couponInput, setCouponInput] = useState('');
  const [applied, setApplied] = useState<{ coupon: Coupon; discount: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [selection, setSelection] = useState<PaymentMethodSelection>(loadPaymentPreference);
  const [savedDraft, setSavedDraft] = useState<Booking | null>(null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftError, setDraftError] = useState('');
  const [offline, setOffline] = useState(() => isDemoMode());

  useEffect(() => onDemoModeChange(setOffline), []);

  const handleSelection = (next: PaymentMethodSelection) => {
    setSelection(next);
    savePaymentPreference(next);
  };

  const goToStep = (next: CheckoutStep) => {
    setStep(next);
    setDraftError('');
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  if (savedDraft) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <BookingPageHeader
          eyebrow="Unpaid Booking Draft"
          title="Your selection was saved"
          subtitle="No payment was taken and no confirmed ticket was issued. Live payments coming soon — payment gateway integration coming soon."
          icon={FileText}
          image="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80"
        />
        <div className="glass-strong mt-8 rounded-3xl p-6 sm:p-8" data-testid="unpaid-draft-saved">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Payment gateway integration coming soon.
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                We saved <strong>{savedDraft.itemTitle}</strong> as an unpaid draft under reference{' '}
                <span className="font-mono font-bold">{savedDraft.reference}</span>. You can review, resume
                or remove it from My Bookings when payments become available.
              </p>
            </div>
          </div>
          <dl className="mt-5 grid gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-xs dark:border-white/10 dark:bg-white/[0.03] sm:grid-cols-2">
            <div><dt className="text-slate-400">Booking status</dt><dd className="mt-0.5 font-bold text-amber-600 dark:text-amber-400">Unpaid draft</dd></div>
            <div><dt className="text-slate-400">Payment status</dt><dd className="mt-0.5 font-bold text-amber-600 dark:text-amber-400">Unpaid — no charge made</dd></div>
            <div><dt className="text-slate-400">Preferred method</dt><dd className="mt-0.5 font-bold text-slate-800 dark:text-slate-200">{savedDraft.selectedPaymentOption || savedDraft.paymentMethod}</dd></div>
            <div><dt className="text-slate-400">Indicative total amount</dt><dd className="mt-0.5 font-bold text-violet-600 dark:text-cyan-300">{currency(savedDraft.total)}</dd></div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/my-bookings?tab=draft"><Button icon={<FileText className="h-4 w-4" />}>View unpaid drafts</Button></Link>
            <Link to="/"><Button variant="outline">Explore TicketNova</Button></Link>
          </div>
        </div>
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass rounded-3xl p-10">
          <Ticket className="mx-auto h-10 w-10 text-violet-500" />
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">No booking in progress</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Start by choosing a movie, flight, train, bus or event.</p>
          <Link to="/" className="btn-gradient mt-6 inline-block rounded-xl px-6 py-3 text-sm font-semibold text-white">Explore TicketNova</Link>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="glass-strong rounded-3xl p-10">
          <Lock className="mx-auto h-10 w-10 text-violet-500" />
          <h1 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">Sign in to save your booking draft</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Your {draft.category} selection is saved — log in or create an account to continue to checkout.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/login" state={{ from: '/checkout' }} className="btn-gradient rounded-xl px-6 py-3 text-sm font-semibold text-white">Log in</Link>
            <Link to="/register" className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold dark:border-white/15">Sign up</Link>
          </div>
        </div>
      </div>
    );
  }

  const discount = applied?.discount || 0;
  const quote = demoCheckoutAdapter.getQuote({ ticketPrice: draft.subtotal, discount });
  const preview = demoCheckoutAdapter.previewDemoCheckout({ ticketPrice: draft.subtotal, discount, selection });
  const canSaveDraft = passengers.length > 0 && passengers.every((p) => p.name.trim().length > 0);
  const disabledReason = canSaveDraft ? undefined : 'Enter a name for every passenger / attendee to save a draft.';
  const currentStepIndex = STEPS.findIndex((s) => s.id === step);

  const applyCoupon = async () => {
    if (!couponInput.trim()) return error('Enter a coupon code first.');
    setCouponLoading(true);
    try {
      const res = await api.post<{ coupon: Coupon; discount: number }>('coupons/validate', { code: couponInput, amount: draft.subtotal });
      setApplied(res);
      success(`${res.coupon.code} applied — you saved ${currency(res.discount)}!`);
    } catch (err) {
      setApplied(null);
      error((err as Error).message);
    } finally {
      setCouponLoading(false);
    }
  };

  const updatePassenger = (index: number, key: keyof Passenger, value: string) => {
    setPassengers((prev) => prev.map((p, i) => (i === index ? { ...p, [key]: value } : p)));
  };

  const validatePassengers = () => {
    for (let i = 0; i < passengers.length; i++) {
      if (!passengers[i].name.trim()) {
        error(`Please enter a name for passenger / attendee ${i + 1}.`);
        return false;
      }
    }
    return true;
  };

  const saveUnpaidDraft = async () => {
    if (!validatePassengers() || savingDraft) return;
    setSavingDraft(true);
    setDraftError('');
    try {
      const created = await api.post<Booking>('bookings', {
        category: draft.category,
        itemId: draft.itemId,
        itemTitle: draft.itemTitle,
        subtitle: draft.subtitle,
        image: draft.image,
        date: draft.date,
        time: draft.time,
        routeOrVenue: draft.routeOrVenue,
        seats: draft.seats,
        tierBreakdown: draft.tierBreakdown,
        passengerCount: draft.passengerCount,
        passengers: passengers.map((p) => ({
          name: p.name.trim(),
          ...(p.email?.trim() ? { email: p.email.trim() } : {}),
          ...(p.phone?.trim() ? { phone: p.phone.trim() } : {}),
        })),
        unitPrice: draft.unitPrice,
        subtotal: draft.subtotal,
        discount,
        couponCode: applied?.coupon.code || undefined,
        total: quote.totalAmount,
        paymentMethod: selection.groupId,
        selectedPaymentOption: `${selection.groupLabel} · ${selection.label}`,
      });
      clearDraft();
      setSavedDraft(created);
      success(`Unpaid draft saved (${created.reference}). No charge was made.`);
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    } catch (err) {
      setDraftError((err as Error).message || 'Could not save your unpaid draft. Please retry.');
      error('Could not save your unpaid draft. Please retry.');
    } finally {
      setSavingDraft(false);
    }
  };

  const submitSelection = (e: FormEvent) => {
    e.preventDefault();
    if (!validatePassengers()) return;
    goToStep('review');
  };

  return (
    <div>
      <BookingPageHeader
        eyebrow="Final Step · Demo Checkout"
        title="Checkout"
        subtitle="Review your order, choose a payment method and explore the clearly labelled demo checkout. No live payments are processed."
        icon={Ticket}
        image="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1600&q=80"
      />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-2xl bg-white/50 p-4 dark:bg-white/[0.03]"><BookingProgress current="payment" /></div>
        <PreviewNotice variant="full" className="mb-6" />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-400/25 bg-violet-500/[0.07] px-4 py-3 text-xs font-medium text-violet-800 dark:text-violet-200">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-violet-500" />
            Secure demo checkout: we never ask for card numbers, CVV, UPI PINs or banking credentials. Payment gateway integration coming soon.
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
            <Clock3 className="h-3 w-3" /> {LIVE_PAYMENTS_NOTICE}
          </span>
        </div>

        <nav aria-label="Checkout steps" className="mb-7 grid grid-cols-3 gap-2 sm:gap-3" data-testid="checkout-steps">
          {STEPS.map((s, i) => {
            const active = s.id === step;
            const complete = i < currentStepIndex;
            return (
              <button
                key={s.id}
                type="button"
                disabled={i > currentStepIndex}
                onClick={() => goToStep(s.id)}
                aria-current={active ? 'step' : undefined}
                className={`flex items-center gap-2 rounded-2xl border px-2.5 py-2.5 text-left transition sm:px-4 sm:py-3 disabled:cursor-not-allowed disabled:opacity-50 ${
                  active
                    ? 'border-violet-500/70 bg-violet-500/10 shadow-lg shadow-violet-500/10'
                    : complete
                      ? 'border-emerald-400/30 bg-emerald-500/[0.06]'
                      : 'border-slate-200/80 bg-white/50 dark:border-white/10 dark:bg-white/[0.03]'
                }`}
              >
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                  active ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white' : complete ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-400'
                }`}>
                  {complete ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-extrabold text-slate-900 dark:text-white sm:text-xs">{s.label}</span>
                  <span className="hidden text-[10px] text-slate-400 sm:block">{complete ? 'Completed' : active ? 'In progress' : 'Upcoming'}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <AnimatePresence mode="wait">
          {step === 'selection' && (
            <motion.form
              key="selection"
              onSubmit={submitSelection}
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="grid gap-6 lg:grid-cols-[1.5fr_1fr]"
            >
              <div className="space-y-6">
                <section className="glass rounded-3xl p-6">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><User className="h-5 w-5 text-violet-500" /> Passenger &amp; attendee details</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">One form per traveller or ticket holder ({passengers.length})</p>
                  <div className="mt-5 space-y-5">
                    {passengers.map((p, i) => (
                      <div key={i} className="rounded-2xl border border-slate-200/80 p-4 dark:border-white/10">
                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                          {draft.category === 'event' ? 'Attendee' : 'Passenger'} {i + 1} {i === 0 && <span className="font-medium normal-case text-slate-400">(primary contact)</span>}
                        </p>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div>
                            <label className="label" htmlFor={`pax-name-${i}`}>Full name *</label>
                            <input id={`pax-name-${i}`} required className="input" placeholder="As on ID" value={p.name} onChange={(e) => updatePassenger(i, 'name', e.target.value)} />
                          </div>
                          <div>
                            <label className="label" htmlFor={`pax-email-${i}`}>Email</label>
                            <div className="relative"><Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" /><input id={`pax-email-${i}`} type="email" className="input pl-9" placeholder="you@example.com" value={p.email || ''} onChange={(e) => updatePassenger(i, 'email', e.target.value)} /></div>
                          </div>
                          <div>
                            <label className="label" htmlFor={`pax-phone-${i}`}>Phone</label>
                            <div className="relative"><Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" /><input id={`pax-phone-${i}`} className="input pl-9" placeholder="+91 98765 43210" value={p.phone || ''} onChange={(e) => updatePassenger(i, 'phone', e.target.value)} /></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="space-y-4" aria-label="Payment method">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                    <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><CreditCard className="h-5 w-5 text-violet-500" /> Payment method</h2>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${offline ? 'border-amber-400/30 bg-amber-500/10 text-amber-700 dark:text-amber-300' : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'}`} data-testid="backend-connection-status">
                        <span className={`h-1.5 w-1.5 rounded-full ${offline ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                        {offline ? 'Offline preview' : 'Backend connected'}
                      </span>
                      {offline && (
                        <button type="button" onClick={() => void reconnectToBackend()} className="text-[10px] font-bold text-violet-600 underline dark:text-violet-300">Retry</button>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        Gateway offline
                      </span>
                    </div>
                  </div>
                  <div className="glass rounded-3xl p-5 sm:p-6">
                    <PaymentMethodSelector value={selection} onChange={handleSelection} />
                  </div>
                  <PaymentGatewayNotice amount={quote.totalAmount} selection={selection} canSaveDraft={canSaveDraft} disabledReason={disabledReason} />
                </section>
              </div>

              <div className="space-y-5">
                <section className="glass-strong sticky top-24 rounded-3xl p-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Booking summary</h2>
                  <div className="mt-4 flex gap-3.5">
                    <ImageWithFallback src={draft.image} label={draft.itemTitle} alt={draft.itemTitle} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">{draft.itemTitle}</p>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{draft.subtitle}</p>
                      <p className="mt-1 text-[11px] text-violet-600 dark:text-violet-300">{draft.routeOrVenue}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">{formatDate(draft.date)} · {draft.time}</p>
                    </div>
                  </div>

                  {draft.seats.length > 0 && (
                    <div className="mt-4 rounded-xl bg-slate-100/70 px-3.5 py-2.5 text-xs dark:bg-white/[0.04]">
                      <span className="text-slate-500 dark:text-slate-400">Seats: </span>
                      <strong className="text-slate-900 dark:text-white">{draft.seats.join(', ')}</strong>
                    </div>
                  )}
                  {draft.tierBreakdown && (
                    <div className="mt-4 space-y-1 rounded-xl bg-slate-100/70 px-3.5 py-2.5 text-xs dark:bg-white/[0.04]">
                      {draft.tierBreakdown.map((b) => <div key={b.name} className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">{b.name} × {b.quantity}</span><span className="font-semibold">{currency(b.price * b.quantity)}</span></div>)}
                    </div>
                  )}
                  {draft.meta && (
                    <dl className="mt-4 space-y-1.5 border-t border-slate-200/70 pt-3 text-[11px] dark:border-white/10">
                      {Object.entries(draft.meta).map(([k, v]) => <div key={k} className="flex justify-between gap-3"><dt className="text-slate-500 dark:text-slate-400">{k}</dt><dd className="text-right font-semibold text-slate-700 dark:text-slate-200">{v}</dd></div>)}
                    </dl>
                  )}

                  <div className="mt-5 border-t border-slate-200/70 pt-4 dark:border-white/10">
                    <label className="label" htmlFor="coupon">Have a coupon?</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1"><Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="coupon" className="input pl-9 uppercase" placeholder="NOVA20" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} /></div>
                      <Button type="button" variant="outline" onClick={applyCoupon} loading={couponLoading}>Apply</Button>
                    </div>
                    <p className="mt-2 text-[10px] text-slate-400">Try NOVA20, FIRSTFLIGHT, WEEKEND15 or NOVA100</p>
                    {applied && (
                      <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {applied.coupon.code} applied · {applied.coupon.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-5">
                    <CheckoutPriceBreakdown quote={quote} passengerCount={draft.passengerCount} compact />
                  </div>

                  <div className="mt-5">
                    <Button type="submit" className="w-full" disabled={!canSaveDraft}>
                      Review order
                    </Button>
                    {!canSaveDraft && disabledReason && (
                      <p className="mt-2 text-center text-[10px] font-semibold text-amber-600 dark:text-amber-400">{disabledReason}</p>
                    )}
                  </div>

                  <p className="mt-4 text-center text-[11px] font-medium text-amber-600 dark:text-amber-400">
                    {LIVE_PAYMENTS_NOTICE}. Saving a draft makes no charge.
                  </p>
                </section>
              </div>
            </motion.form>
          )}

          {step === 'review' && (
            <motion.div
              key="review"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="mx-auto max-w-4xl"
            >
              <OrderReview
                draft={draft}
                passengers={passengers}
                selection={selection}
                quote={quote}
                couponCode={applied?.coupon.code}
                onBack={() => goToStep('selection')}
                onContinue={() => goToStep('demo')}
              />
            </motion.div>
          )}

          {step === 'demo' && (
            <motion.div
              key="demo"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="mx-auto max-w-4xl space-y-4"
            >
              {draftError && (
                <p className="flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> {draftError}
                </p>
              )}
              <DemoCheckout
                preview={preview}
                selection={selection}
                passengerCount={draft.passengerCount}
                canSaveDraft={canSaveDraft}
                disabledReason={disabledReason}
                savingDraft={savingDraft}
                onBack={() => goToStep('review')}
                onSaveDraft={() => void saveUnpaidDraft()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
