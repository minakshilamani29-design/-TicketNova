import { ArrowLeft, FileText, FlaskConical } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookingPageHeader } from '../../components/ui/BookingPageHeader';

interface Props {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  tone?: 'purple' | 'blue' | 'cyan' | 'pink';
  draft?: boolean;
  children: ReactNode;
}

export function InfoPage({ eyebrow, title, subtitle, image, tone = 'purple', draft = false, children }: Props) {
  return (
    <div>
      <BookingPageHeader eyebrow={eyebrow} title={title} subtitle={subtitle} icon={FileText} image={image} tone={tone} />
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        {draft && (
          <div className="mb-7 flex items-start gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-800 dark:text-amber-200">
            <FlaskConical className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div>
              <p className="font-extrabold uppercase tracking-wider">Draft policy — pending legal review</p>
              <p className="mt-1">This document is a template for demonstration purposes and is not legal advice or a binding agreement. Do not rely on it for real transactions.</p>
            </div>
          </div>
        )}
        <div className="glass space-y-6 rounded-3xl p-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:p-9">{children}</div>
        <div className="mt-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-violet-600 hover:text-violet-500 dark:text-violet-300">
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

export function InfoSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-lg font-extrabold text-slate-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}
