import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { SmartAssistant } from '../assistant/SmartAssistant';
import { DemoBanner } from '../ui/DemoBanner';
import { PageTransition } from '../ui/PageTransition';
import { Preloader } from '../ui/Preloader';
import { Footer } from './Footer';
import { Navbar } from './Navbar';

export function Layout() {
  const [firstLoad] = useState(() => {
    try {
      return !sessionStorage.getItem('ticketnova_preloaded');
    } catch {
      return true;
    }
  });
  const [showPreloader, setShowPreloader] = useState(firstLoad);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const done = () => {
    try {
      sessionStorage.setItem('ticketnova_preloaded', '1');
    } catch {
      // ignore
    }
    setShowPreloader(false);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {showPreloader && <Preloader onDone={done} />}
      <div className="pointer-events-none fixed inset-0 -z-10 aurora opacity-70" />
      <div className="pointer-events-none fixed inset-0 -z-10 grid-glow opacity-35" />
      <DemoBanner />
      <Navbar />
      <main className="min-h-[70vh]">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />

      <button
        type="button"
        onClick={() => setAssistantOpen((v) => !v)}
        className="no-print fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-3 text-sm font-bold text-white shadow-glow transition hover:scale-105"
        aria-label={assistantOpen ? 'Close Nova assistant' : 'Open Nova Smart Search Assistant'}
        aria-expanded={assistantOpen}
      >
        <Sparkles className="h-4 w-4" />
        <span className="hidden sm:inline">Ask Nova</span>
      </button>

      <AnimatePresence>
        {assistantOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            className="no-print fixed bottom-20 right-5 z-40 w-[min(92vw,400px)]"
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => setAssistantOpen(false)}
                aria-label="Close assistant"
                className="absolute -right-2 -top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-midnight-900 text-white ring-1 ring-white/20"
              >
                <X className="h-4 w-4" />
              </button>
              <SmartAssistant compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
