import React, { useEffect, useState } from 'react';
import { Toaster, toast as sonnerToast } from 'sonner';
import { AnimatePresence, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';

import { DashboardView } from './components/views/DashboardView';
import { MeetingsView } from './components/views/MeetingsView';
import { MeetingPrepView } from './components/views/MeetingPrepView';
import { ConnectionsView } from './components/views/ConnectionsView';
import { HowItWorksModal } from './components/common/HowItWorksModal';
import { LoginGateView } from './components/auth/LoginGateView';
import { BreakUiToggle } from './components/common/BreakUiToggle';
import type { BreakUiMode } from './data/breakUiFixtures';
import { ExternalLink } from 'lucide-react';

const MainLayout: React.FC = () => {
  const { currentScreen, toast, dismissToast, isAuthenticated } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [breakMode, setBreakMode] = useState<BreakUiMode>(() => {
    const param = new URLSearchParams(window.location.search).get('data');
    if (param === 'worst' || param === 'empty' || param === 'demo') return param;
    return 'demo';
  });

  const handleBreakModeChange = (next: BreakUiMode) => {
    setBreakMode(next);
    const url = new URL(window.location.href);
    url.searchParams.set('data', next);
    window.history.replaceState({}, '', url.toString());
  };

  useEffect(() => {
    if (!toast) return;
    if (toast.type === 'success') sonnerToast.success(toast.message);
    else if (toast.type === 'error') sonnerToast.error(toast.message);
    else sonnerToast.info(toast.message);
    dismissToast();
  }, [toast, dismissToast]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f4f4f5] text-[#111111] flex flex-col font-sans selection:bg-[#111111] selection:text-white">
        <Toaster
          theme="light"
          position="bottom-right"
          toastOptions={{
            style: {
              borderRadius: '999px',
              border: '1px solid rgba(17,17,17,0.08)',
              background: '#ffffff',
              color: '#111111',
              boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
            },
          }}
        />
        <LoginGateView />
      </div>
    );
  }

  const renderActiveScreen = () => {
    switch (currentScreen) {
      case 'meetings':
        return <MeetingsView />;
      case 'preparation':
        return <MeetingPrepView />;
      case 'connections':
        return <ConnectionsView />;
      case 'dashboard':
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f4f5] text-[#111111] flex flex-col font-sans selection:bg-[#111111] selection:text-white relative">
      {/* Precision right-edge ruler rail (Premotio detail) */}
      <div
        aria-hidden="true"
        className="hidden xl:block fixed top-0 right-0 bottom-0 w-3 ruler-rail pointer-events-none z-20 opacity-60"
      />

      <HowItWorksModal />

      <Toaster
        theme="light"
        position="bottom-right"
        toastOptions={{
          style: {
            borderRadius: '16px',
            border: '1px solid rgba(17,17,17,0.08)',
            background: '#ffffff',
            color: '#111111',
            boxShadow: '0 10px 30px -6px rgba(0,0,0,0.1)',
          },
        }}
      />
      <BreakUiToggle mode={breakMode} onChange={handleBreakModeChange} />

      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="lg:pl-64 flex-1 flex flex-col min-w-0">
        <TopHeader onOpenMobile={() => setMobileOpen(true)} />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentScreen}
              initial={{ opacity: 0, transform: 'translateY(8px)' }}
              animate={{ opacity: 1, transform: 'translateY(0px)' }}
              exit={{ opacity: 0, transform: 'translateY(-4px)' }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            >
              {renderActiveScreen()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Premotio-inspired high-contrast Obsidian Footer */}
        <footer className="bg-[#050505] text-white px-4 sm:px-8 py-8 mt-8">
          <div className="max-w-6xl mx-auto flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/10 pb-6">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-medium mb-1">
                  Executive Intelligence Engine
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white text-[#050505] flex items-center justify-center font-display font-extrabold text-lg tracking-tight">
                    MP
                  </div>
                  <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                    meetprep
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs text-zinc-400">
                <a
                  href="https://github.com/swarajshelke12"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white flex items-center gap-1 transition-colors"
                >
                  <span>GitHub</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href="https://linkedin.com/in/swaraj-shelke-0a3a752b8"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white flex items-center gap-1 transition-colors"
                >
                  <span>LinkedIn</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-zinc-500">
              <span>© 2026 meetprep · Autonomous AI Meeting Preparation</span>
              <span>Engineered by Swaraj Shelke</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}

export default App;
