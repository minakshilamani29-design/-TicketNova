import { ArrowLeft, CheckCircle2, MessageSquareText, RefreshCw, Smartphone } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth, type OtpRequestResponse } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import type { User } from '../../types';
import { Button } from './Button';

interface Props {
  email: string;
  phone: string;
  title?: string;
  subtitle?: string;
  onVerified: (user: User) => void;
  onBack: () => void;
}

export function PhoneOtpPanel({ email, phone, title = 'Verify your registered mobile', subtitle, onVerified, onBack }: Props) {
  const { requestOtp, verifyOtp } = useAuth();
  const { success, error } = useToast();
  const [sentInfo, setSentInfo] = useState<OtpRequestResponse | null>(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const started = useRef(false);

  const sendOtp = useCallback(async (showToast = false) => {
    setLoading(true);
    setOtp('');
    try {
      const info = await requestOtp(email, phone);
      setSentInfo(info);
      setResendIn(info.resendAfterSeconds);
      if (showToast) success('OTP sent by SMS');
    } catch (err) {
      error((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [email, phone, requestOtp, success, error, sentInfo, onBack]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void sendOtp();
    // Send exactly one SMS OTP when entering this step.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setInterval(() => setResendIn((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(timer);
  }, [resendIn]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    try {
      const user = await verifyOtp(email, phone, otp);
      success(`Verified! Welcome, ${user.name.split(' ')[0]}.`);
      onVerified(user);
    } catch (err) {
      error((err as Error).message);
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="space-y-4">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-300">
        <ArrowLeft className="h-3.5 w-3.5" /> Change email or mobile number
      </button>

      <div className="flex items-start gap-3 rounded-2xl border border-violet-400/25 bg-violet-500/5 p-3.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300"><Smartphone className="h-4 w-4" /></span>
        <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          <p className="text-sm font-bold text-slate-900 dark:text-white">{title}</p>
          <p className="mt-1">
            {subtitle || (sentInfo
              ? `Enter the 6-digit code sent by SMS to your registered mobile ${sentInfo.maskedPhone} for ${email}.`
              : 'Sending a 6-digit SMS OTP to your registered mobile number…')}
          </p>
        </div>
      </div>

      {sentInfo?.delivery === 'sms' && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300" data-testid="sms-delivery-notice">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> {sentInfo.notice}
        </p>
      )}

      <form onSubmit={submit} className="space-y-3.5">
        <div>
          <label htmlFor="otp-code" className="label">6-digit OTP</label>
          <div className="relative">
            <MessageSquareText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="otp-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              pattern="\d{6}"
              maxLength={6}
              placeholder="000000"
              className="input pl-10 text-center font-mono text-lg tracking-[0.3em]"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
          </div>
        </div>
        <Button type="submit" size="lg" fullWidth loading={verifying || loading}>Verify OTP & sign in</Button>
      </form>

      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-500 dark:text-slate-400">Didn&apos;t get the SMS?</span>
        <button
          type="button"
          disabled={resendIn > 0 || loading}
          onClick={() => void sendOtp(true)}
          className="inline-flex items-center gap-1.5 font-bold text-violet-600 underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-50 dark:text-violet-300"
        >
          <RefreshCw className="h-3.5 w-3.5" /> {resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend OTP'}
        </button>
      </div>
    </div>
  );
}
