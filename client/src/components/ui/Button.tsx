import { Loader2 } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'subtle';
type Size = 'sm' | 'md' | 'lg';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
}

const variants: Record<Variant, string> = {
  primary: 'btn-gradient font-semibold',
  secondary: 'bg-midnight-700 text-white hover:bg-midnight-600 dark:bg-white/10 dark:hover:bg-white/15 font-semibold',
  outline: 'border border-slate-300 bg-white/70 text-slate-800 hover:border-nova-purple hover:text-nova-purple dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:border-nova-purple dark:hover:text-violet-300 font-semibold',
  ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white font-medium',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 font-semibold shadow-lg shadow-rose-500/20',
  subtle: 'bg-nova-purple/10 text-violet-700 hover:bg-nova-purple/20 dark:text-violet-300 font-semibold',
};

const sizes: Record<Size, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3.5 text-sm rounded-2xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
}
