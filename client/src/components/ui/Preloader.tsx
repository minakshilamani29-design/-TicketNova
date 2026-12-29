import { motion } from 'framer-motion';
import { Ticket } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Preloader({ onDone }: { onDone?: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setVisible(false);
      onDone?.();
    }, 1250);
    return () => window.clearTimeout(t);
  }, [onDone]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-midnight-950 aurora"
    >
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span className="absolute inset-0 animate-pulse-ring rounded-3xl border border-violet-400/50" />
        <motion.div
          animate={{ rotate: [0, -10, 10, -5, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 1.1, ease: 'easeInOut' }}
          className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600 via-blue-600 to-cyan-400 shadow-glow"
        >
          <Ticket className="h-10 w-10 -rotate-12 text-white" strokeWidth={2.2} />
        </motion.div>
      </div>
      <motion.h1
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mt-6 text-2xl font-extrabold tracking-tight text-white"
      >
        Ticket<span className="gradient-text">Nova</span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-1.5 text-xs font-medium uppercase tracking-[0.25em] text-slate-400"
      >
        Your Ticket to Everything
      </motion.p>
      <div className="mt-8 h-1 w-40 overflow-hidden rounded-full bg-white/10">
        <motion.div initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.15, ease: 'easeInOut' }} className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400" />
      </div>
    </motion.div>
  );
}
