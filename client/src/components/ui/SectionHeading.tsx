import { motion } from 'framer-motion';
import { type LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface Props {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  actionTo?: string;
  centered?: boolean;
}

export function SectionHeading({ eyebrow, title, subtitle, icon: Icon, actionLabel, actionTo, centered = false }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.45 }}
      className={`mb-8 flex flex-wrap items-end justify-between gap-4 ${centered ? 'flex-col items-center text-center' : ''}`}
    >
      <div className={centered ? 'max-w-2xl' : ''}>
        {eyebrow && (
          <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-300">
            {Icon && <Icon className="h-3.5 w-3.5" />}
            {eyebrow}
          </span>
        )}
        <h2 className="section-title">{title}</h2>
        {subtitle && <p className="section-subtitle">{subtitle}</p>}
      </div>
      {actionTo && actionLabel && (
        <Link
          to={actionTo}
          className="group inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 transition hover:text-cyan-600 dark:text-violet-300 dark:hover:text-cyan-300"
        >
          {actionLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </motion.div>
  );
}
