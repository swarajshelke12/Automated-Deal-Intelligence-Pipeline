import React from 'react';
import { useApp } from '../../context/AppContext';
import { Menu, HelpCircle, LogOut, ArrowRight } from 'lucide-react';

interface TopHeaderProps {
  onOpenMobile: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({ onOpenMobile }) => {
  const { currentScreen, setCurrentScreen, workflowStatus, openGuide, logout, authenticatedClient } = useApp();

  const getScreenDetails = () => {
    switch (currentScreen) {
      case 'dashboard':
        return {
          title: 'Overview',
          subtitle: 'Automation health & upcoming intelligence sessions'
        };
      case 'meetings':
        return {
          title: 'Meetings',
          subtitle: 'Scheduled calls and automated research statuses'
        };
      case 'preparation':
        return {
          title: 'Dossiers',
          subtitle: 'Executive brief, email history, LinkedIn insights & talking points'
        };
      case 'connections':
        return {
          title: 'Connections',
          subtitle: 'Client credentials and AI pipeline configuration'
        };
      default:
        return {
          title: 'meetprep',
          subtitle: 'Engineered by Swaraj Shelke'
        };
    }
  };

  const { title, subtitle } = getScreenDetails();

  return (
    <header className="sticky top-0 z-30 px-4 sm:px-6 pt-3 pb-2 pointer-events-none">
      {/* Premotio-style floating frosted pill bar */}
      <div className="max-w-6xl mx-auto h-13 glass-pill rounded-full px-3 sm:px-5 flex items-center justify-between gap-3 pointer-events-auto">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onOpenMobile}
            className="p-1.5 text-zinc-600 hover:text-[#111111] rounded-full lg:hidden hover:bg-black/[0.05] transition-colors shrink-0"
            aria-label="Open mobile navigation"
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <h1 className="font-display text-sm font-bold text-[#111111] tracking-tight truncate">
              {title}
            </h1>
            <span className="hidden md:inline text-zinc-300">·</span>
            <p className="text-[11px] text-zinc-500 hidden md:block truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Status Indicator Pill */}
          <div
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-medium ${
              workflowStatus.isActive
                ? 'bg-emerald-50/90 border-emerald-200 text-emerald-700'
                : 'bg-zinc-100/90 border-black/[0.06] text-zinc-500'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                workflowStatus.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-400'
              }`}
            />
            <span>{workflowStatus.isActive ? 'Live' : 'Standby'}</span>
          </div>

          {/* How It Works Text Button */}
          <button
            onClick={openGuide}
            className="px-3 py-1.5 rounded-full text-zinc-600 hover:text-[#111111] hover:bg-black/[0.04] text-xs font-medium transition-colors flex items-center gap-1.5"
            title="Open guide"
          >
            <HelpCircle className="w-3.5 h-3.5 text-zinc-500" />
            <span className="hidden xs:inline">How it works</span>
          </button>

          {/* Primary Obsidian Pill CTA (Premotio style) */}
          <button
            onClick={() => setCurrentScreen('connections')}
            className="px-3.5 py-1.5 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <span>Setup</span>
            <ArrowRight className="w-3 h-3" />
          </button>

          {authenticatedClient && (
            <button
              onClick={logout}
              className="p-1.5 rounded-full text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors hidden sm:flex"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
