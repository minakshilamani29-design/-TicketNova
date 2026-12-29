import { CalendarDays, Camera, KeyRound, Loader2, LogOut, Mail, MapPin, Phone, ShieldCheck, Smartphone, Trash2, User as UserIcon } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { PhoneOtpPanel } from '../components/ui/PhoneOtpPanel';
import { useAuth, type AuthConfig } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../lib/format';

export function Profile() {
  const { user, updateProfile, changePassword, getAuthConfig, logout } = useAuth();
  const { success, error, info } = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', city: user?.city || '' });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [authConfig, setAuthConfig] = useState<AuthConfig | null>(null);
  const [otpOpen, setOtpOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    getAuthConfig()
      .then((cfg) => { if (active) setAuthConfig(cfg); })
      .catch(() => undefined);
    return () => { active = false; };
  }, [getAuthConfig]);

  if (!user) return null;

  /** Resize/crop to a compact square data URL before saving to the profile. */
  const resizeImage = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('The selected file is not a valid image.'));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Image processing is unavailable in this browser.'));
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

  const handleAvatar = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      error('Choose a PNG, JPEG or WebP photo.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      error('Profile photo must be smaller than 2 MB.');
      return;
    }
    setUploading(true);
    try {
      const avatar = await resizeImage(file);
      await updateProfile({ avatar });
      success('Profile photo updated.');
    } catch (err) {
      error((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const removeAvatar = async () => {
    setUploading(true);
    try {
      await updateProfile({ avatar: '' });
      success('Profile photo removed.');
    } catch (err) {
      error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateProfile(form);
      success('Profile updated successfully.');
    } catch (err) {
      error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const submitPasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) return error('New passwords do not match.');
    if (pwForm.newPassword.length < 8) return error('New password must be at least 8 characters.');
    setPwLoading(true);
    try {
      await changePassword(pwForm.currentPassword, pwForm.newPassword);
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      success('Password changed. Other sessions have been signed out.');
    } catch (err) {
      error((err as Error).message);
    } finally {
      setPwLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    info('Signed out. See you soon!');
    navigate('/', { replace: true });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">Account</p>
          <h1 className="section-title mt-1">Profile settings</h1>
          <p className="section-subtitle">Manage your details and booking preferences.</p>
        </div>
        <Link to="/my-bookings" className="btn-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white">My Bookings</Link>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="glass flex flex-col items-center rounded-3xl p-6 text-center md:col-span-1">
          <div className="relative">
            <Avatar user={user} className="h-24 w-24 text-3xl" />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              aria-label="Upload profile photo"
              className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-violet-600 text-white shadow-lg transition hover:bg-violet-500 disabled:opacity-60 dark:border-midnight-900"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleAvatar} aria-label="Choose profile photo" />
          </div>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="text-xs font-bold text-violet-600 hover:underline disabled:opacity-60 dark:text-violet-300">
              {uploading ? 'Updating…' : user.avatar ? 'Change photo' : 'Add profile photo'}
            </button>
            {user.avatar && (
              <button type="button" onClick={removeAvatar} disabled={uploading} className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline dark:text-rose-400">
                <Trash2 className="h-3 w-3" /> Remove
              </button>
            )}
          </div>
          <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{user.name}</h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          <p className="mt-1 text-[10px] text-slate-400">PNG, JPEG or WebP · max 2 MB · cropped to 160×160</p>
          <span className={`mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${user.role === 'admin' ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300' : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'}`}>
            {user.role === 'admin' ? <ShieldCheck className="h-3.5 w-3.5" /> : <UserIcon className="h-3.5 w-3.5" />}
            {user.role}
          </span>
          <div className="mt-6 w-full space-y-2.5 border-t border-slate-200/70 pt-5 text-left text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
            <p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-violet-500" /> {user.email}</p>
            <p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-violet-500" /> {user.phone || 'Not added'}</p>
            <p className="flex items-center gap-2"><MapPin className="h-3.5 w-3.5 text-violet-500" /> {user.city || 'Not added'}</p>
            <p className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5 text-violet-500" /> Joined {formatDate(user.createdAt || new Date().toISOString())}</p>
          </div>
        </div>

        <form onSubmit={submit} className="glass rounded-3xl p-6 sm:p-8 md:col-span-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Personal information</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">These details can be used to prefill passenger information at checkout.</p>
          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="prof-name" className="label">Full name</label>
              <input id="prof-name" required className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="prof-phone" className="label">Phone</label>
                <input id="prof-phone" className="input" placeholder="+91 98765 43210" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="prof-city" className="label">City</label>
                <input id="prof-city" className="input" placeholder="Mumbai" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
              </div>
            </div>
            <div>
              <label htmlFor="prof-email" className="label">Email (read-only)</label>
              <input id="prof-email" className="input opacity-60" disabled value={user.email} />
            </div>
            <Button type="submit" loading={loading}>Save changes</Button>
          </div>
        </form>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="glass rounded-3xl p-6 sm:p-8">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"><KeyRound className="h-4 w-4 text-violet-500" /> Change password</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Changing your password signs out other active sessions.</p>
          <form onSubmit={submitPasswordChange} className="mt-5 space-y-3.5">
            <div>
              <label htmlFor="pw-current" className="label">Current password</label>
              <input id="pw-current" type="password" required autoComplete="current-password" className="input" value={pwForm.currentPassword} onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="pw-new" className="label">New password</label>
              <input id="pw-new" type="password" required minLength={8} autoComplete="new-password" className="input" value={pwForm.newPassword} onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))} />
            </div>
            <div>
              <label htmlFor="pw-confirm" className="label">Confirm new password</label>
              <input id="pw-confirm" type="password" required minLength={8} autoComplete="new-password" className="input" value={pwForm.confirm} onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))} />
            </div>
            <Button type="submit" loading={pwLoading}>Update password</Button>
          </form>
          <div className="mt-5 border-t border-slate-200/70 pt-4 dark:border-white/10">
            <Link to="/forgot-password" className="text-xs font-semibold text-violet-600 hover:underline dark:text-violet-300">Forgot your password?</Link>
          </div>
        </section>

        <section className="glass rounded-3xl p-6 sm:p-8">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"><Smartphone className="h-4 w-4 text-violet-500" /> Mobile OTP sign-in</h3>
          {!authConfig ? (
            <p className="mt-3 flex items-center gap-2 text-xs text-slate-500"><Loader2 className="h-4 w-4 animate-spin text-violet-500" /> Checking SMS provider…</p>
          ) : !authConfig.smsConfigured ? (
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Optional SMS OTP login is unavailable until Twilio is configured on the server. Email and password sign-in works now.</p>
          ) : !user.phone ? (
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">Save a mobile number in Personal information above to enable real SMS OTP login on this account.</p>
          ) : otpOpen ? (
            <div className="mt-4">
              <PhoneOtpPanel
                email={user.email}
                phone={user.phone}
                title="Verify your mobile number"
                subtitle="Enter the 6-digit OTP sent by SMS to your saved mobile number."
                onVerified={() => setOtpOpen(false)}
                onBack={() => setOtpOpen(false)}
              />
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Saved mobile: <span className="font-semibold text-slate-700 dark:text-slate-200">{user.phone}</span>{' '}
                <span className={user.phoneVerified ? 'font-bold text-emerald-600 dark:text-emerald-400' : 'font-bold text-amber-600 dark:text-amber-400'}>
                  {user.phoneVerified ? '· Verified' : '· Not verified'}
                </span>
              </p>
              <Button variant="outline" size="sm" onClick={() => setOtpOpen(true)}>
                {user.phoneVerified ? 'Re-verify with SMS OTP' : 'Verify with SMS OTP'}
              </Button>
            </div>
          )}
          <div className="mt-6 border-t border-slate-200/70 pt-4 dark:border-white/10">
            <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 text-xs font-bold text-rose-600 hover:underline dark:text-rose-400">
              <LogOut className="h-3.5 w-3.5" /> Sign out of this account
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
