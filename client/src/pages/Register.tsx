import { Eye, EyeOff, Lock, Mail, MapPin, Phone, User } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthShell } from '../components/ui/AuthShell';
import { Button } from '../components/ui/Button';
import { useAuth, type AuthConfig } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function Register() {
  const { register, getAuthConfig } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', phone: '', city: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authConfig, setAuthConfig] = useState<AuthConfig | null>(null);

  useEffect(() => {
    let active = true;
    getAuthConfig()
      .then((cfg) => { if (active) setAuthConfig(cfg); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [getAuthConfig]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirm) return error('Passwords do not match.');
    if (form.password.length < 8) return error('Password must be at least 8 characters.');
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.password, form.phone, form.city);
      success(`Account created for ${user.name.split(' ')[0]}! You are now signed in.`);
      navigate('/', { replace: true });
    } catch (err) {
      error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  return (
    <AuthShell
      title="Create your account"
      subtitle="Register with email and password. Add a mobile number to enable optional SMS OTP login."
      footer={<>Already have an account? <Link to="/login" className="font-semibold text-violet-600 hover:underline dark:text-violet-300">Log in</Link></>}
    >
      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label htmlFor="reg-name" className="label">Full name</label>
          <div className="relative"><User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="reg-name" required className="input pl-10" placeholder="Aarav Sharma" value={form.name} onChange={set('name')} /></div>
        </div>
        <div>
          <label htmlFor="reg-email" className="label">Email address</label>
          <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="reg-email" type="email" required autoComplete="email" className="input pl-10" placeholder="you@example.com" value={form.email} onChange={set('email')} /></div>
        </div>
        <div>
          <label htmlFor="reg-phone" className="label">Mobile number <span className="font-normal text-slate-400">(optional)</span></label>
          <div className="relative"><Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="reg-phone" type="tel" autoComplete="tel" className="input pl-10" placeholder="+91 98765 43210" value={form.phone} onChange={set('phone')} /></div>
          <p className="mt-1 text-[11px] text-slate-400">
            {authConfig?.smsConfigured
              ? 'Used for optional real SMS OTP login and verification.'
              : 'Optional — SMS OTP login becomes available when Twilio is configured.'}
          </p>
        </div>
        <div>
          <label htmlFor="reg-city" className="label">City (optional)</label>
          <div className="relative"><MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="reg-city" className="input pl-10" placeholder="Mumbai" value={form.city} onChange={set('city')} /></div>
        </div>
        <div>
          <label htmlFor="reg-password" className="label">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="reg-password" type={show ? 'text' : 'password'} required minLength={8} autoComplete="new-password" className="input pl-10 pr-11" placeholder="At least 8 characters" value={form.password} onChange={set('password')} />
            <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
          </div>
        </div>
        <div>
          <label htmlFor="reg-confirm" className="label">Confirm password</label>
          <div className="relative"><Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="reg-confirm" type={show ? 'text' : 'password'} required className="input pl-10" placeholder="Repeat your password" value={form.confirm} onChange={set('confirm')} /></div>
        </div>
        <Button type="submit" size="lg" fullWidth loading={loading}>Create account</Button>
      </form>
      <p className="mt-4 text-center text-[11px] text-slate-400">Your account is stored in MongoDB with a securely hashed password. No payment gateway is connected.</p>
    </AuthShell>
  );
}
