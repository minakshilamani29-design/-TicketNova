import { Banknote, CreditCard, Landmark, Smartphone, Wallet } from 'lucide-react';
import type { PaymentIconId, PaymentMethodGroupId } from './paymentMethods';

interface Props {
  icon: PaymentIconId;
  size?: 'sm' | 'md' | 'lg';
}

const sizeClass = {
  sm: 'h-9 w-9 text-[10px] rounded-xl',
  md: 'h-11 w-11 text-xs rounded-2xl',
  lg: 'h-14 w-14 text-sm rounded-2xl',
};

/** Self-contained brand-style marks — no external scripts, images or tracking. */
export function PaymentMethodIcon({ icon, size = 'md' }: Props) {
  const base = `flex shrink-0 items-center justify-center font-black tracking-tight ${sizeClass[size]}`;

  switch (icon) {
    case 'gpay':
      return (
        <span className={`${base} bg-white text-slate-900 shadow-sm ring-1 ring-slate-200`} aria-label="Google Pay logo">
          <svg viewBox="0 0 24 24" className="h-6 w-6" role="img" aria-hidden="true">
            <path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.4z" />
            <path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.8-5.6-4.2H3.1v2.6A10 10 0 0 0 12 22z" />
            <path fill="#FBBC05" d="M6.4 13.8a6 6 0 0 1 0-3.6V7.6H3.1a10 10 0 0 0 0 8.8l3.3-2.6z" />
            <path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.6l3.3 2.6C7.2 7.9 9.4 6.1 12 6.1z" />
          </svg>
        </span>
      );
    case 'phonepe':
      return (
        <span className={`${base} bg-[#5f259f] text-white`} aria-label="PhonePe logo">
          <span className="text-[11px] font-black leading-none">PhonePe</span>
        </span>
      );
    case 'paytm':
      return (
        <span className={`${base} bg-[#00baf2] text-white`} aria-label="Paytm logo">
          <span className="text-[12px] font-black leading-none">Paytm</span>
        </span>
      );
    case 'bhim':
      return (
        <span className={`${base} bg-gradient-to-br from-orange-500 to-amber-500 text-white`} aria-label="BHIM logo">
          <span className="text-[11px] font-black leading-none">BHIM</span>
        </span>
      );
    case 'visa':
      return (
        <span className={`${base} bg-[#1a1f71] text-white italic`} aria-label="Visa logo">
          <span className="text-[13px] font-black leading-none tracking-tighter">VISA</span>
        </span>
      );
    case 'mastercard':
      return (
        <span className={`${base} bg-slate-900`} aria-label="Mastercard logo">
          <svg viewBox="0 0 36 24" className="h-6 w-8" role="img" aria-hidden="true">
            <circle cx="13" cy="12" r="9" fill="#EB001B" />
            <circle cx="23" cy="12" r="9" fill="#F79E1B" fillOpacity="0.92" />
            <path d="M18 5.2a9 9 0 0 0 0 13.6 9 9 0 0 0 0-13.6z" fill="#FF5F00" />
          </svg>
        </span>
      );
    case 'rupay':
      return (
        <span className={`${base} bg-white text-[#0b4ea2] ring-1 ring-slate-200`} aria-label="RuPay logo">
          <span className="border-b-2 border-[#f7941d] pb-0.5 text-[11px] font-black leading-none text-[#097939]">RuPay</span>
        </span>
      );
    case 'amex':
      return (
        <span className={`${base} bg-[#2e77bc] text-white`} aria-label="American Express logo">
          <span className="text-[10px] font-black leading-none">AMEX</span>
        </span>
      );
    case 'hdfc':
      return (
        <span className={`${base} bg-[#004c8f] text-white`} aria-label="HDFC Bank logo">
          <svg viewBox="0 0 32 32" className="h-6 w-6" role="img" aria-hidden="true">
            <rect x="4" y="4" width="24" height="24" rx="4" fill="white" />
            <path d="M16 7 26 11v3H6v-3l10-4zm-8 9h3v7h-3v-7zm5 0h3v7h-3v-7zm5 0h3v7h-3v-7zm5 0h3v7h-3v-7zM6 25h20v2H6v-2z" fill="#004c8f" />
          </svg>
        </span>
      );
    case 'icici':
      return (
        <span className={`${base} bg-[#f37021] text-white`} aria-label="ICICI Bank logo">
          <span className="text-[10px] font-black leading-none">ICICI</span>
        </span>
      );
    case 'sbi':
      return (
        <span className={`${base} bg-white text-[#22409a] ring-1 ring-slate-200`} aria-label="State Bank of India logo">
          <svg viewBox="0 0 32 32" className="h-6 w-6" role="img" aria-hidden="true">
            <circle cx="16" cy="16" r="11" fill="none" stroke="#22409a" strokeWidth="2.6" />
            <path d="M11 20v-7l3-2v9m0-9 3-2v11m0-11 3 2v9" fill="none" stroke="#22409a" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
      );
    case 'axis':
      return (
        <span className={`${base} bg-[#97144d] text-white`} aria-label="Axis Bank logo">
          <span className="text-[10px] font-black leading-none">AXIS</span>
        </span>
      );
    case 'kotak':
      return (
        <span className={`${base} bg-[#ed1c24] text-white`} aria-label="Kotak Mahindra Bank logo">
          <span className="text-[9px] font-black leading-none">KOTAK</span>
        </span>
      );
    case 'amazonpay':
      return (
        <span className={`${base} bg-[#232f3e] text-[#ff9900]`} aria-label="Amazon Pay logo">
          <span className="text-[10px] font-black leading-none">amazon pay</span>
        </span>
      );
    case 'mobikwik':
      return (
        <span className={`${base} bg-[#1c3c94] text-white`} aria-label="MobiKwik logo">
          <span className="text-[10px] font-black leading-none">MobiKwik</span>
        </span>
      );
    case 'freecharge':
      return (
        <span className={`${base} bg-[#ef4123] text-white`} aria-label="Freecharge logo">
          <span className="text-[9px] font-black leading-none">Freecharge</span>
        </span>
      );
    default:
      return (
        <span className={`${base} bg-violet-500/15 text-violet-600 dark:text-violet-300`} aria-label="Payment method">
          <Wallet className="h-5 w-5" />
        </span>
      );
  }
}

export function PaymentGroupIcon({ groupId }: { groupId: PaymentMethodGroupId | string }) {
  switch (groupId) {
    case 'upi': return <Smartphone className="h-5 w-5" aria-hidden="true" />;
    case 'creditCard': return <CreditCard className="h-5 w-5" aria-hidden="true" />;
    case 'debitCard': return <Banknote className="h-5 w-5" aria-hidden="true" />;
    case 'netbanking': return <Landmark className="h-5 w-5" aria-hidden="true" />;
    default: return <Wallet className="h-5 w-5" aria-hidden="true" />;
  }
}
