import { Eye, EyeOff, KeyRound, Lock, Mail, MessageSquareText, ShieldCheck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthShell } from '../components/ui/AuthShell';
import { Button } from '../components/ui/Button';
import { PhoneOtpPanel } from '../components/ui/PhoneOtpPanel';
import { useAuth, type AuthConfig } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { User } from '../types';

export function Login() {
  const { login, getAuthConfig } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/';
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState<'password' | 'otp'>('password');
  const [authConfig, setAuthConfig] = useState<AuthConfig | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    getAuthConfig()
      .then((cfg) => { if (active) setAuthConfig(cfg); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [getAuthConfig]);

  const goAfterLogin = (loggedIn: User) => {
    success(`Welcome back, ${loggedIn.name.split(' ')[0]}!`);
    navigate(loggedIn.role === 'admin' && from === '/' ? '/admin' : from === '/login' ? '/' : from, { replace: true });
  };

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      goAfterLogin(await login(email, password));
    } catch (err) {
      error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const submitOtpDetails = (e: FormEvent) => {
    e.preventDefault();
    setStep('otp');
  };

  return (
    <AuthShell
      title={step === 'otp' ? 'Verify your mobile number' : 'Welcome back'}
      subtitle={step === 'otp'
        ? 'Enter the real SMS OTP sent to your registered mobile number.'
        : 'Sign in with your registered email and password.'}
      footer={<>New to TicketNova? <Link to="/register" className="font-semibold text-violet-600 hover:underline dark:text-violet-300">Create an account</Link></>}
    >
      {step === 'otp' ? (
        <PhoneOtpPanel
          email={email}
          phone={phone}
          onVerified={goAfterLogin}
          onBack={() => setStep('password')}
        />
      ) : (
        <>
          <form onSubmit={submitPassword} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="label">Email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input id="login-email" type="email" required autoComplete="email" className="input pl-10" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="label">Password</label>
                <Link to="/forgot-password" className="text-[11px] font-semibold text-violet-600 hover:underline dark:text-violet-300">Forgot password?</Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  className="input pl-10 pr-11"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" size="lg" fullWidth loading={loading} icon={<KeyRound className="h-4 w-4" />}>Sign in</Button>
          </form>

          <div className="mt-5 border-t border-slate-200/70 pt-4 dark:border-white/10">
            {authConfig?.smsConfigured ? (
              <details className="group">
                <summary className="flex cursor-pointer items-center justify-center gap-2 text-xs font-semibold text-slate-500 hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-300">
                  <MessageSquareText className="h-4 w-4" /> Sign in with mobile OTP instead
                </summary>
                <form onSubmit={submitOtpDetails} className="mt-3 space-y-3 rounded-2xl border border-slate-200/70 p-3 dark:border-white/10">
                  <div>
                    <label htmlFor="otp-email" className="label">Registered email address</label>
                    <input id="otp-email" type="email" required className="input" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div>
                    <label htmlFor="otp-phone" className="label">Registered mobile number</label>
                    <input id="otp-phone" type="tel" required autoComplete="tel" className="input" placeholder="+91 98765 12345" value={phone} onChange={(e) => setPhone(e.target.value)} />
                  </div>
                  <p className="text-[11px] text-slate-400">A real SMS OTP is sent to the mobile number registered on your account.</p>
                  <Button type="submit" size="sm" fullWidth variant="outline" icon={<ShieldCheck className="h-4 w-4" />}>Send SMS OTP</Button>
                </form>
              </details>
            ) : (
              <p className="text-center text-[11px] text-slate-400">
                Mobile OTP sign-in is optional and available when Twilio SMS is configured on the server.
              </p>
            )}
          </div>
        </>
      )}
    </AuthShell>
  );
}
