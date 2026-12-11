import React from 'react';
import { useApp } from '../../context/AppContext';
import type { Screen } from '../../types';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Calendar,
  FileText,
  Settings,
  ExternalLink,
  X,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const { currentScreen, setCurrentScreen, meetings, logout, authenticatedClient } = useApp();

  const meetingsBadge = meetings.length > 0 ? `${meetings.length}` : undefined;

  const navItems: { id: Screen; num: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[] = [
    { id: 'dashboard', num: '01', label: 'Overview', icon: LayoutDashboard },
    { id: 'meetings', num: '02', label: 'Meetings', icon: Calendar, badge: meetingsBadge },
    { id: 'preparation', num: '03', label: 'Dossiers', icon: FileText },
    { id: 'connections', num: '04', label: 'Connections', icon: Settings }
  ];

  const handleNavClick = (screen: Screen) => {
    setCurrentScreen(screen);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/25 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white/95 backdrop-blur-xl border-r border-black/[0.07] flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="px-5 py-4 border-b border-black/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#111111] text-white flex items-center justify-center font-display font-bold text-sm tracking-tight shadow-sm shrink-0">
              MP
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-[#111111] text-sm tracking-tight truncate">
                  meetprep
                </span>
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-zinc-100 text-zinc-600 border border-black/[0.06] shrink-0">
                  CRM
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 font-medium truncate">Swaraj Shelke</p>
            </div>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="text-zinc-500 hover:text-[#111111] lg:hidden p-1.5 rounded-full hover:bg-zinc-100 transition-colors"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Intelligence Pill */}
        <div className="px-3.5 py-2 mx-3.5 mt-4 rounded-full bg-zinc-100/80 border border-black/[0.06] flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-[11px] font-medium text-zinc-700 truncate">Deal Intelligence</span>
          </div>
          <a
            href="https://github.com/swarajshelke12"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-zinc-500 hover:text-[#111111] flex items-center gap-0.5 transition-colors shrink-0 ml-1.5"
          >
            <span>swaraj</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3.5 py-5 space-y-1 overflow-y-auto">
          <div className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
            Workspace
          </div>

          {navItems.map((item) => {
            const isActive = currentScreen === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-full text-left transition-colors ${
                  isActive
                    ? 'text-white font-medium'
                    : 'text-zinc-600 hover:text-[#111111] hover:bg-zinc-100/80'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: 'spring', duration: 0.42, bounce: 0.16 }}
                    className="absolute inset-0 rounded-full bg-[#111111] shadow-[0_4px_14px_rgba(17,17,17,0.18)]"
                  />
                )}

                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full border shrink-0 ${
                      isActive
                        ? 'border-white/20 text-zinc-300 bg-white/10'
                        : 'border-black/[0.08] text-zinc-400 bg-white'
                    }`}
                  >
                    {item.num}
                  </span>
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-zinc-400'}`} />
                  <span className="text-xs truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`relative z-10 px-2 py-0.5 text-[10px] font-medium rounded-full tabular-nums shrink-0 ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-zinc-100 text-zinc-600 border border-black/[0.06]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Client User Profile Footer */}
        <div className="p-3.5 border-t border-black/[0.06] bg-zinc-50/70">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#111111] flex items-center justify-center text-[11px] font-semibold text-white shrink-0">
                {authenticatedClient ? authenticatedClient.slice(0, 2).toUpperCase() : 'SS'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[#111111] truncate" title={authenticatedClient || 'Authorized Client'}>
                  {authenticatedClient || 'Authorized Client'}
                </p>
                <p className="text-[10px] text-emerald-600 font-medium truncate flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span>Authorized Session</span>
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="p-1.5 rounded-full text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0"
              title="Sign Out & Lock CRM"
              aria-label="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
