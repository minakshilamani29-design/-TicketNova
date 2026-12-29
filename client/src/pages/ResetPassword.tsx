import { AlertCircle, ArrowLeft, Eye, EyeOff, KeyRound, Loader2, Lock } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthShell } from '../components/ui/AuthShell';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function ResetPassword() {
  const { validateResetToken, resetPassword } = useAuth();
  const { success, error } = useToast();
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    if (!token) {
      setChecking(false);
      return;
    }
    validateResetToken(token)
      .then((res) => { if (active) setValid(res.valid); })
      .catch((err) => { if (active) error((err as Error).message); })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [token, validateResetToken, error]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) return error('Passwords do not match.');
    if (password.length < 8) return error('Password must be at least 8 characters.');
    setSubmitting(true);
    try {
      const res = await resetPassword(token, password);
      success(res.message);
      navigate('/login', { replace: true });
    } catch (err) {
      error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Set a new password for your TicketNova account."
      footer={<Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-violet-600 hover:underline dark:text-violet-300"><ArrowLeft className="h-3.5 w-3.5" /> Back to sign in</Link>}
    >
      {checking ? (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-500" role="status">
          <Loader2 className="h-5 w-5 animate-spin text-violet-500" /> Verifying recovery link…
        </div>
      ) : !valid ? (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300" role="alert">
          <p className="flex items-center gap-2 font-bold"><AlertCircle className="h-4 w-4 shrink-0" /> Invalid or expired link</p>
          <p className="mt-2 text-xs leading-relaxed">This password reset link has expired or was already used. Request a new one to continue.</p>
          <Link to="/forgot-password" className="mt-4 inline-block text-xs font-bold underline">Request a new recovery link</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="reset-password" className="label">New password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="reset-password" type={show ? 'text' : 'password'} required minLength={8} autoComplete="new-password" className="input pl-10 pr-11" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
            </div>
          </div>
          <div>
            <label htmlFor="reset-confirm" className="label">Confirm new password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="reset-confirm" type={show ? 'text' : 'password'} required minLength={8} autoComplete="new-password" className="input pl-10" placeholder="Repeat your new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
          </div>
          <Button type="submit" size="lg" fullWidth loading={submitting} icon={<KeyRound className="h-4 w-4" />}>Update password</Button>
          <p className="text-center text-[11px] text-slate-400">Changing your password signs out other active sessions.</p>
        </form>
      )}
    </AuthShell>
  );
}
