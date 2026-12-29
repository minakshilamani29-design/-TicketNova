import { ChevronDown, MessageSquare, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { InfoPage, InfoSection } from './InfoPage';
import { faqs } from './HelpCenter';

const extraFaqs = [
  {
    q: 'Can I change or remove an unpaid draft?',
    a: 'Yes. Open My Bookings → Unpaid drafts to review or remove a saved draft. Because payment gateways are disconnected and no payment is taken, there is no charge and no refund to process. See the draft Cancellation and Refund Policy for the intended live framework after legal review.',
  },
  {
    q: 'Is my profile photo or personal data sent to a third party?',
    a: 'No. Your account data is stored in the TicketNova database you configure (MongoDB). Profile photos are stored as the image data you provide. TicketNova does not send your data to external ticket providers. Read the draft Privacy Policy for details.',
  },
  {
    q: 'What happens when a provider API is not configured?',
    a: 'Genuine provider endpoints return 503 PROVIDER_NOT_CONFIGURED rather than substituting preview listings. The public catalogue remains clearly labelled as simulated preview inventory so it is never mistaken for real availability.',
  },
  {
    q: 'How do I contact support?',
    a: 'Visit Contact Us or open Dashboard → Support centre while signed in to create a support ticket and track its status.',
  },
];

const allFaqs = [...faqs, ...extraFaqs];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  const [query, setQuery] = useState('');

  const visible = allFaqs
    .map((item, i) => ({ ...item, i }))
    .filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <InfoPage
      eyebrow="Frequently Asked Questions"
      title="Everything you need to know"
      subtitle="Clear answers about preview inventory, payment method selection, unpaid drafts, accounts and support."
      image="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80"
      tone="cyan"
    >
      <InfoSection title="Search all questions">
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <label htmlFor="faq-search" className="sr-only">Search frequently asked questions</label>
          <input
            id="faq-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by keyword, e.g. UPI, drafts, seats…"
            className="input !pl-10"
          />
        </div>
        <div className="space-y-2">
          {visible.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No matching questions. Try the <Link to="/assistant" className="font-semibold text-violet-600 underline dark:text-violet-300">Smart Search Assistant</Link> or <Link to="/contact" className="font-semibold text-violet-600 underline dark:text-violet-300">contact support</Link>.
            </p>
          ) : visible.map((item) => (
            <div key={item.i} className="rounded-2xl border border-slate-200/70 bg-white/50 dark:border-white/10 dark:bg-white/[0.03]">
              <button
                type="button"
                onClick={() => setOpen(open === item.i ? null : item.i)}
                aria-expanded={open === item.i}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold text-slate-900 dark:text-white"
              >
                <span>{item.q}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${open === item.i ? 'rotate-180' : ''}`} />
              </button>
              {open === item.i && (
                <p className="border-t border-slate-200/70 px-4 py-3.5 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                  {item.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </InfoSection>

      <InfoSection title="Need more help?">
        <div className="grid gap-3 sm:grid-cols-3">
          <Link to="/help" className="rounded-2xl border border-slate-200/70 p-4 transition hover:border-violet-400 dark:border-white/10">
            <ShieldCheck className="h-5 w-5 text-violet-500" />
            <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">Help Centre</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Guides and quick links</p>
          </Link>
          <Link to="/assistant" className="rounded-2xl border border-slate-200/70 p-4 transition hover:border-violet-400 dark:border-white/10">
            <Sparkles className="h-5 w-5 text-cyan-500" />
            <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">Ask Nova</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Natural-language search</p>
          </Link>
          <Link to="/dashboard?tab=support" className="rounded-2xl border border-slate-200/70 p-4 transition hover:border-violet-400 dark:border-white/10">
            <MessageSquare className="h-5 w-5 text-fuchsia-500" />
            <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">Support centre</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Open a support ticket</p>
          </Link>
        </div>
      </InfoSection>
    </InfoPage>
  );
}
