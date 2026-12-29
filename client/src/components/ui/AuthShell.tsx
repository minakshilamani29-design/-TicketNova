import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-6xl items-center justify-center gap-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="hidden flex-1 lg:block">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Logo />
          <h2 className="mt-10 text-4xl font-extrabold leading-tight text-slate-900 dark:text-white">
            Your next great <span className="gradient-text">experience</span> starts here.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-slate-600 dark:text-slate-400">
            One account for movies, flights, trains, buses and live events. Save your details, manage unpaid drafts and explore preview inventory.
          </p>
          <div className="mt-8 space-y-3 text-sm text-slate-600 dark:text-slate-300">
            {['Unpaid booking drafts & history', 'Saved favourites & notifications', 'Coupon codes at checkout'].map((item) => (
              <p key={item} className="flex items-center gap-2.5"><Sparkles className="h-4 w-4 text-violet-500" /> {item}</p>
            ))}
          </div>
        </motion.div>
      </div>
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="glass-strong w-full max-w-md rounded-3xl p-7 sm:p-9">
        <div className="mb-6 lg:hidden"><Logo /></div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{title}</h1>
        <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
        <div className="mt-7">{children}</div>
        <div className="mt-6 border-t border-slate-200/70 pt-5 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">{footer}</div>
      </motion.div>
    </div>
  );
}

export const authFooterLinks = { home: <Link to="/" className="font-semibold text-violet-600 hover:underline dark:text-violet-300">Back to home</Link> };
