import React, { useEffect, useState } from 'react';
import { Toaster, toast as sonnerToast } from 'sonner';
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

  // If client is not authenticated with developer-assigned credentials, lock access
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-[#ccff00] selection:text-black">
        <Toaster theme="dark" position="bottom-right" toastOptions={{ style: { borderRadius: 0, border: '1px solid #262626', background: '#0a0a0a', color: '#ffffff' } }} />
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
    <div className="min-h-screen bg-black text-white flex flex-col font-sans selection:bg-[#ccff00] selection:text-black">
      {/* How It Works User Guide Modal */}
      <HowItWorksModal />

      {/* Sonner Toast Notifications */}
      <Toaster theme="dark" position="bottom-right" toastOptions={{ style: { borderRadius: 0, border: '1px solid #262626', background: '#0a0a0a', color: '#ffffff' } }} />
      <BreakUiToggle mode={breakMode} onChange={handleBreakModeChange} />

      {/* Fixed Sidebar */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <TopHeader onOpenMobile={() => setMobileOpen(true)} />

        {/* Active Screen Viewport */}
        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">
          {renderActiveScreen()}
        </main>

        {/* Minimal Athletic Portal Footer */}
        <footer className="border-t border-neutral-800 px-4 sm:px-6 py-4 bg-black text-xs text-neutral-500">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 uppercase tracking-wider font-medium">
              <span className="font-display font-bold text-white tracking-widest">MEETPREP // CRM</span>
              <span>·</span>
              <span className="text-[#ccff00]">AUTONOMOUS INTELLIGENCE</span>
              <span>·</span>
              <span className="text-neutral-300">Swaraj Shelke</span>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <a
                href="https://github.com/swarajshelke12"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-zinc-200 flex items-center gap-1 transition-colors"
              >
                <span>GitHub</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <span>·</span>
              <a
                href="https://linkedin.com/in/swaraj-shelke-0a3a752b8"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 hover:text-zinc-200 flex items-center gap-1 transition-colors"
              >
                <span>LinkedIn</span>
                <ExternalLink className="w-3 h-3" />
              </a>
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
