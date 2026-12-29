import { type LucideIcon } from 'lucide-react';
import { ImageWithFallback } from './ImageWithFallback';

export function BookingPageHeader({
  eyebrow,
  title,
  subtitle,
  icon: Icon,
  image,
  tone = 'purple',
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  image: string;
  tone?: 'purple' | 'blue' | 'cyan' | 'pink';
}) {
  return (
    <section className="relative isolate overflow-hidden border-b border-slate-200/70 py-12 dark:border-white/10 sm:py-16">
      <div className="absolute inset-0 -z-20">
        <ImageWithFallback src={image} label={title} tone={tone} alt="" className="h-full w-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight-950/90 via-midnight-950/70 to-midnight-950/40" />
      </div>
      <div className="pointer-events-none absolute -left-16 -z-10 h-64 w-64 rounded-full bg-violet-600/25 blur-[90px]" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-violet-300">
          <Icon className="h-3.5 w-3.5" /> {eyebrow}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">{subtitle}</p>
      </div>
    </section>
  );
}
