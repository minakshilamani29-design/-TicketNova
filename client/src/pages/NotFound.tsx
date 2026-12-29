import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';

export function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-600/20 to-cyan-500/20 text-violet-400 ring-1 ring-violet-400/20">
        <Compass className="h-10 w-10" />
      </div>
      <p className="mt-6 text-6xl font-extrabold gradient-text">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">This route is off the map</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="mt-7"><Button size="lg">Back to TicketNova</Button></Link>
    </div>
  );
}
