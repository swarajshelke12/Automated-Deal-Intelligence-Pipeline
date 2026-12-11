import React from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  CheckCircle2,
  ArrowRight,
  Video,
  ChevronRight,
  ShieldCheck,
  Settings,
  MessageSquare,
  Sparkles,
  RefreshCw,
  X
} from 'lucide-react';

const isImageUrl = (val?: string) =>
  Boolean(val && (val.startsWith('http') || val.startsWith('data:') || val.startsWith('/')));

export const DashboardView: React.FC = () => {
  const {
    meetings,
    viewMeetingPrep,
    setCurrentScreen,
    workflowStatus,
    credentials,
    openGuide,
    justCompletedSetup,
    dismissCompletedSetupNotice,
    isSyncing,
    syncCalendar
  } = useApp();

  const preparedCount = meetings.filter((m) => m.status === 'Prepared').length;
  const inProgressCount = meetings.filter((m) => m.status === 'In Progress').length;
  const isLocked = credentials.status === 'Locked & Expired';
  const isConfigured =
    (credentials.status === 'Configured' || credentials.status === 'Submitted') && !isLocked;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* ── Setup Completed Success Banner ─────────────────────────────────── */}
      {justCompletedSetup && (
        <motion.div
          initial={{ opacity: 0, transform: 'translateY(-6px)' }}
          animate={{ opacity: 1, transform: 'translateY(0px)' }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-emerald-950 truncate">Setup Active — 12-Hour Production Vault Armed</p>
              <p className="text-[11px] text-emerald-700 mt-0.5">
                Your calendar is linked, briefings are ready, and your WhatsApp dispatch will trigger 60 minutes before calls.
              </p>
            </div>
          </div>
          <button
            onClick={dismissCompletedSetupNotice}
            className="text-emerald-600 hover:text-emerald-900 p-1.5 rounded-full hover:bg-emerald-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}

      {/* ── Editorial Hero Banner (Premotio Studio Style) ──────────────────── */}
      <div className="studio-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium border ${
                  isConfigured
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-amber-50 border-amber-200 text-amber-700'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                  }`}
                />
                {isConfigured ? 'Automated Intelligence Active' : 'Setup Required'}
              </span>
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-medium bg-zinc-100 text-zinc-600 border border-black/[0.06]">
                12h Ephemeral Vault
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight leading-[1.08]">
              Start with the good part.
              <span className="text-zinc-400 block sm:inline sm:ml-2">→ Executive briefings on autopilot.</span>
            </h1>
            <p className="text-xs sm:text-[13px] text-zinc-500 leading-relaxed max-w-2xl">
              Engineered by <span className="text-[#111111] font-medium">Swaraj Shelke</span>. Autonomous calendar monitoring, attendee research, and executive WhatsApp briefings delivered 60 minutes before calls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={syncCalendar}
              disabled={isSyncing}
              className="px-4 py-2 rounded-full bg-zinc-100 hover:bg-zinc-200/80 text-[#111111] text-xs font-medium border border-black/[0.06] transition-colors flex items-center gap-1.5 disabled:opacity-50"
              title="Manually trigger Google Calendar sync"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-zinc-600 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Calendar'}</span>
            </button>
            <button
              onClick={openGuide}
              className="px-4 py-2 rounded-full bg-white hover:bg-zinc-50 text-[#111111] text-xs font-medium border border-black/[0.09] transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-zinc-600" />
              <span>How It Works</span>
            </button>
            <button
              onClick={() => setCurrentScreen('connections')}
              className="px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium transition-colors flex items-center gap-1.5 shadow-sm"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Connections</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Key Executive Metrics (Numbered Studio Bento) ──────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        {[
          {
            num: '01',
            label: 'Upcoming Meetings',
            value: meetings.length,
            sub: 'Synced from calendar',
            icon: <Calendar className="w-3.5 h-3.5" />,
          },
          {
            num: '02',
            label: 'Briefs Prepared',
            value: preparedCount,
            sub: inProgressCount > 0 ? `${inProgressCount} in progress` : 'All caught up',
            icon: <CheckCircle2 className="w-3.5 h-3.5" />,
          },
          {
            num: '03',
            label: 'WhatsApp Dispatch',
            value: isConfigured ? 'Active' : 'Pending',
            sub: 'Sent 60m before call',
            icon: <MessageSquare className="w-3.5 h-3.5" />,
          },
          {
            num: '04',
            label: 'Security Vault',
            value: '12h Cycle',
            sub: 'Zero-knowledge auto purge',
            icon: <ShieldCheck className="w-3.5 h-3.5" />,
          }
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, transform: 'translateY(8px)' }}
            animate={{ opacity: 1, transform: 'translateY(0px)' }}
            transition={{ duration: 0.24, delay: idx * 0.04, ease: [0.23, 1, 0.32, 1] }}
            className="studio-card studio-card-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 border border-black/[0.06]">
                {stat.num}
              </span>
              <div className="w-7 h-7 rounded-full bg-zinc-100 text-[#111111] flex items-center justify-center shrink-0">
                {stat.icon}
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold tracking-tight text-[#111111] tabular-nums">
                {stat.value}
              </div>
              <div className="text-xs font-medium text-zinc-700 mt-0.5">{stat.label}</div>
              <p className="text-[11px] text-zinc-400 mt-0.5">{stat.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Main Content Grid ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Left: Upcoming Meetings (3 Cols) */}
        <div className="lg:col-span-3 studio-card rounded-3xl overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06]">
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold text-[#111111]">
                Upcoming Meetings &amp; Briefings
              </h2>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Click any session to open its AI executive dossier
              </p>
            </div>
            <button
              onClick={() => setCurrentScreen('meetings')}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-zinc-600 hover:text-[#111111] hover:bg-zinc-100 flex items-center gap-1 transition-colors shrink-0"
            >
              <span>View all</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-black/[0.05] flex-1">
            {meetings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                <div className="w-11 h-11 rounded-full bg-zinc-100 border border-black/[0.06] flex items-center justify-center mb-3 text-zinc-400">
                  <Calendar className="w-5 h-5" />
                </div>
                <p className="text-xs font-semibold text-[#111111]">No scheduled meetings yet</p>
                <p className="text-[11px] text-zinc-500 mt-1 max-w-xs leading-relaxed">
                  Connect your Google Calendar or click &quot;Sync Calendar&quot; to scan upcoming sessions and auto-generate briefings.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={syncCalendar}
                    disabled={isSyncing}
                    className="px-4 py-2 rounded-full bg-zinc-100 hover:bg-zinc-200/80 text-[#111111] text-xs font-medium border border-black/[0.06] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-emerald-600 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>Sync Google Calendar</span>
                  </button>
                  <button
                    onClick={() => setCurrentScreen('connections')}
                    className="px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Configure Setup</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              meetings.slice(0, 4).map((meeting) => (
                <div
                  key={meeting.id}
                  onClick={() => viewMeetingPrep(meeting.id)}
                  className="px-6 py-4 flex items-center justify-between gap-3 hover:bg-zinc-50/90 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    {isImageUrl(meeting.attendeeAvatar) ? (
                      <img
                        src={meeting.attendeeAvatar}
                        alt={meeting.attendeeName}
                        className="w-10 h-10 rounded-full object-cover border border-black/[0.08] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center text-xs font-semibold shrink-0">
                        {(meeting.attendeeAvatar || meeting.attendeeName || '?').slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className="text-xs font-semibold text-[#111111] truncate">
                          {meeting.attendeeName}
                        </p>
                        {meeting.attendeeCompany && (
                          <>
                            <span className="text-[10px] text-zinc-300 shrink-0">•</span>
                            <span className="text-[11px] text-zinc-500 truncate">{meeting.attendeeCompany}</span>
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5 flex-wrap">
                        <span className="tabular-nums">{meeting.date} at {meeting.time.split(' - ')[0]}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Video className="w-3 h-3" />
                          <span>{meeting.platform}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2.5 py-0.5 text-[10px] font-medium rounded-full border ${
                        meeting.status === 'Prepared'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-amber-50 border-amber-200 text-amber-700'
                      }`}
                    >
                      {meeting.status === 'Prepared' ? 'Brief Ready' : 'Researching'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        viewMeetingPrep(meeting.id);
                      }}
                      className="p-1.5 rounded-full bg-zinc-100 group-hover:bg-[#111111] text-zinc-600 group-hover:text-white transition-colors"
                      title="Open brief"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Compact Dispatch & Status (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* Dispatch Status */}
          <div className="studio-card rounded-3xl p-5 space-y-3.5">
            <div className="flex items-center gap-3 pb-3 border-b border-black/[0.06]">
              <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <MessageSquare className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-xs font-bold text-[#111111]">WhatsApp Dispatch</h3>
                <p className="text-[11px] text-zinc-500">Autonomous delivery</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-500">Delivery Status</span>
                <span className={`font-semibold ${isConfigured ? 'text-emerald-600' : 'text-zinc-500'}`}>
                  {isConfigured ? 'Ready & Active' : 'Setup Pending'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-500">Timing</span>
                <span className="text-[#111111] font-medium">60 mins before each call</span>
              </div>
              <div className="flex items-center justify-between text-[11px] gap-2">
                <span className="text-zinc-500 shrink-0">Next Brief</span>
                <span className="text-[#111111] font-medium truncate text-right">
                  {meetings.length > 0
                    ? `${meetings[0].date} · ${meetings[0].attendeeName}`
                    : 'No upcoming calls'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-2 border-t border-black/[0.05]">
                <span className="text-zinc-500">Sync Engine</span>
                <span className="text-zinc-600 font-mono text-[10px]">{workflowStatus.nextRunAt}</span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-zinc-50 border border-black/[0.05] text-[11px] text-zinc-500 leading-relaxed">
              Briefings include attendees&apos; recent email topics, career milestones, and 4 bulletproof talking points.
            </div>
          </div>

          {/* Security & 12h Timeline Badge */}
          <div className="studio-card rounded-3xl p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#111111]">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>12-Hour Security Guarantee</span>
            </div>
            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Your credentials are saved exclusively in browser memory for 12 hours before being completely purged. Zero persistent database tracking.
            </p>
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className="text-zinc-500">Storage Type</span>
              <span className="font-mono text-[#111111] text-[10px] bg-zinc-100 px-2.5 py-0.5 rounded-full border border-black/[0.06]">
                Ephemeral 12h
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
