import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AuthShell } from '../components/ui/AuthShell';
import { Button } from '../components/ui/Button';
import { useAuth, type RecoveryConfig } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function ForgotPassword() {
  const { getRecoveryConfig, requestPasswordReset } = useAuth();
  const { error } = useToast();
  const [config, setConfig] = useState<RecoveryConfig | null>(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  useEffect(() => {
    let active = true;
    getRecoveryConfig()
      .then((cfg) => { if (active) setConfig(cfg); })
      .catch((err) => { if (active) error((err as Error).message); })
      .finally(() => { if (active) setLoadingConfig(false); });
    return () => { active = false; };
  }, [getRecoveryConfig, error]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await requestPasswordReset(email);
      setSentMessage(res.message);
    } catch (err) {
      error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll send a secure, single-use recovery link to your registered email address."
      footer={<Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-violet-600 hover:underline dark:text-violet-300"><ArrowLeft className="h-3.5 w-3.5" /> Back to sign in</Link>}
    >
      {loadingConfig ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-violet-500" /> Checking recovery service…
        </div>
      ) : !config?.emailConfigured ? (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200" role="alert">
          <p className="flex items-center gap-2 font-bold"><AlertCircle className="h-4 w-4 shrink-0" /> Recovery email unavailable</p>
          <p className="mt-2 text-xs leading-relaxed">{config?.notice || 'An authorized email service is not configured on the server yet.'}</p>
        </div>
      ) : sentMessage ? (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-200" role="status">
          <p className="flex items-center gap-2 font-bold"><CheckCircle2 className="h-4 w-4 shrink-0" /> Check your email</p>
          <p className="mt-2 text-xs leading-relaxed">{sentMessage}</p>
          <Link to="/login" className="mt-4 inline-block text-xs font-bold underline">Return to sign in</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="label">Registered email address</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="forgot-email" type="email" required autoComplete="email" className="input pl-10" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>
          <Button type="submit" size="lg" fullWidth loading={submitting} icon={<Send className="h-4 w-4" />}>Send recovery link</Button>
          <p className="text-center text-[11px] text-slate-400">Recovery links expire in 30 minutes and can only be used once.</p>
        </form>
      )}
    </AuthShell>
  );
}
