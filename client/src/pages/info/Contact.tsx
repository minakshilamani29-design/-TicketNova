import { CheckCircle2, Mail, MapPin, MessageSquare, Send, ShieldAlert } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { api } from '../../lib/api';
import type { SupportTicket } from '../../types';
import { InfoPage, InfoSection } from './InfoPage';

export function Contact() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const { refresh } = useWorkspace();
  const [form, setForm] = useState({
    subject: '', category: 'other' as SupportTicket['category'], message: '', bookingReference: '',
  });
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      error('Please sign in to submit a support request so we can attach it to your account.');
      return;
    }
    setBusy(true);
    try {
      await api.post('dashboard/support/tickets', form);
      setSubmitted(true);
      setForm({ subject: '', category: 'other', message: '', bookingReference: '' });
      success('Support request saved to your dashboard (preview mode).');
      refresh();
    } catch (err) {
      error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <InfoPage
      eyebrow="Contact Us"
      title="We would love to hear from you"
      subtitle="Send a question, report an issue or share feedback. Support requests in preview mode are saved to your dashboard."
      image="https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1600&q=80"
      tone="cyan"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-4">
          <p className="flex items-center gap-3"><Mail className="h-5 w-5 text-violet-400" /> <span>hello@ticketnova.app</span></p>
          <p className="flex items-center gap-3"><MapPin className="h-5 w-5 text-cyan-400" /> Built for travellers worldwide</p>
          <p className="flex items-center gap-3"><MessageSquare className="h-5 w-5 text-violet-400" /> Track your requests in <Link to="/dashboard?tab=support" className="font-semibold text-violet-600 underline dark:text-violet-300">Dashboard → Support centre</Link></p>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <p>Preview mode: no live support desk or real email is connected. For a faster answer, try the <Link to="/assistant" className="font-bold underline">Smart Search Assistant</Link> or the <Link to="/help" className="font-bold underline">Help Centre</Link>.</p>
        </div>
      </div>

      <InfoSection title="Send a message">
        {submitted && (
          <p className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> Request saved. View it in your dashboard under Support centre.
          </p>
        )}
        {!user ? (
          <p className="rounded-xl border border-slate-200/70 p-4 text-sm dark:border-white/10">
            Please <Link to="/login" state={{ from: '/contact' }} className="font-bold text-violet-600 underline dark:text-violet-300">sign in</Link> to open a support ticket.
          </p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-subject" className="mb-1 block text-xs font-bold">Subject</label>
                <input id="contact-subject" required minLength={3} maxLength={140} className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" />
              </div>
              <div>
                <label htmlFor="contact-category" className="mb-1 block text-xs font-bold">Topic</label>
                <select id="contact-category" className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as SupportTicket['category'] })}>
                  <option value="booking">Booking</option><option value="payment">Payment</option>
                  <option value="refund">Refund</option><option value="technical">Technical</option><option value="other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="contact-ref" className="mb-1 block text-xs font-bold">Booking reference (optional)</label>
              <input id="contact-ref" maxLength={40} className="input" value={form.bookingReference} onChange={(e) => setForm({ ...form, bookingReference: e.target.value })} placeholder="TN-…" />
            </div>
            <div>
              <label htmlFor="contact-message" className="mb-1 block text-xs font-bold">Message</label>
              <textarea id="contact-message" required minLength={10} maxLength={3000} rows={5} className="input resize-y" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe your question or issue…" />
            </div>
            <Button type="submit" loading={busy} icon={<Send className="h-4 w-4" />}>Submit request</Button>
          </form>
        )}
      </InfoSection>
    </InfoPage>
  );
}
