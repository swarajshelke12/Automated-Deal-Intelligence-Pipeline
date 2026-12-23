import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Video,
  Calendar,
  Clock,
  ArrowRight,
  Settings,
  RefreshCw
} from 'lucide-react';
import type { PreparationStatus } from '../../types';

const isImageUrl = (val?: string) =>
  Boolean(val && (val.startsWith('http') || val.startsWith('data:') || val.startsWith('/')));

export const MeetingsView: React.FC = () => {
  const { meetings, clearMeetings, viewMeetingPrep, setCurrentScreen, isSyncing, syncCalendar } = useApp();
  const [filter, setFilter] = useState<'All' | PreparationStatus>('All');
  const [search, setSearch] = useState('');

  const filteredMeetings = meetings.filter(meeting => {
    const matchesFilter = filter === 'All' || meeting.status === filter;
    const matchesSearch =
      meeting.attendeeName.toLowerCase().includes(search.toLowerCase()) ||
      meeting.attendeeCompany.toLowerCase().includes(search.toLowerCase()) ||
      meeting.title.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header & Search / Premotio Pill Filters */}
      <div className="studio-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-xl font-bold text-[#111111] tracking-tight">
              Upcoming Meetings
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Review calendar sessions and their automated research dossiers
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative min-w-[220px]">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search attendee or company..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-zinc-50 border border-black/[0.08] focus:bg-white focus:border-[#111111] rounded-full pl-9 pr-4 py-2 text-xs text-[#111111] placeholder-zinc-400 focus:outline-none transition-all"
              />
            </div>

            {/* Premotio-style Floating Pill Segmented Filter + Sync */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-0.5 bg-zinc-100 p-1 rounded-full border border-black/[0.06] text-xs">
                {(['All', 'Prepared', 'In Progress', 'Scheduled'] as const).map(tab => {
                  const active = filter === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setFilter(tab)}
                      className={`relative px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap ${
                        active ? 'text-white' : 'text-zinc-600 hover:text-[#111111]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="meetings-filter-pill"
                          transition={{ type: 'spring', duration: 0.38, bounce: 0.16 }}
                          className="absolute inset-0 rounded-full bg-[#111111] shadow-xs"
                        />
                      )}
                      <span className="relative z-10">{tab}</span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={syncCalendar}
                disabled={isSyncing}
                className="px-3.5 py-2 rounded-full bg-white hover:bg-zinc-50 text-[#111111] text-xs font-medium border border-black/[0.08] transition-colors flex items-center gap-1.5 disabled:opacity-50 shadow-2xs"
                title="Refresh calendar sessions"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-zinc-500 ${isSyncing ? 'animate-spin text-emerald-600' : ''}`} />
                <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Sync'}</span>
              </button>

              {meetings.length > 0 && (
                <button
                  onClick={clearMeetings}
                  className="px-3.5 py-2 rounded-full bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium border border-red-200 transition-colors"
                  title="Clear all synced meetings from the CRM"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Meetings List */}
      <div className="studio-card rounded-3xl overflow-hidden">
        <div className="px-6 py-3.5 border-b border-black/[0.06] flex items-center justify-between text-xs text-zinc-500 bg-zinc-50/60">
          <span className="tabular-nums">
            Showing <strong className="text-[#111111]">{filteredMeetings.length}</strong> of {meetings.length} {meetings.length === 1 ? 'meeting' : 'meetings'}
          </span>
          <span className="text-zinc-400">Auto-synced with Google Calendar</span>
        </div>

        <div className="divide-y divide-black/[0.05]">
          {meetings.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
              <div className="w-12 h-12 rounded-full bg-zinc-100 border border-black/[0.06] flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-zinc-400" />
              </div>
              <p className="text-sm font-semibold text-[#111111]">No meetings synced yet</p>
              <p className="text-xs text-zinc-500 mt-1.5 max-w-sm leading-relaxed">
                Connect your Google Calendar via Connections. Once the automation workflow runs, upcoming meetings will appear here automatically.
              </p>
              <button
                onClick={() => setCurrentScreen('connections')}
                className="mt-5 px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium transition-colors flex items-center gap-1.5"
              >
                <Settings className="w-3.5 h-3.5" />
                Set up credentials
              </button>
            </div>
          )}

          {meetings.length > 0 && filteredMeetings.length === 0 && (
            <div className="p-12 text-center text-zinc-500 text-xs">
              No meetings match your current search or filter.
            </div>
          )}

          {filteredMeetings.map((meeting) => (
            <div
              key={meeting.id}
              className="p-5 sm:px-6 hover:bg-zinc-50/80 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              {/* Left: Attendee Info */}
              <div className="flex items-start gap-4 min-w-0 flex-1">
                {isImageUrl(meeting.attendeeAvatar) ? (
                  <img
                    src={meeting.attendeeAvatar}
                    alt={meeting.attendeeName}
                    className="w-11 h-11 rounded-full object-cover border border-black/[0.08] shrink-0 mt-0.5"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-[#111111] flex items-center justify-center text-xs font-semibold text-white shrink-0 mt-0.5">
                    {(meeting.attendeeAvatar || meeting.attendeeName || '?').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-[#111111] break-words">{meeting.attendeeName}</h3>
                    {meeting.attendeeCompany && (
                      <>
                        <span className="text-xs text-zinc-300">•</span>
                        <span className="text-xs text-zinc-600 font-medium break-words">{meeting.attendeeCompany}</span>
                      </>
                    )}
                  </div>
                  {meeting.attendeeRole && (
                    <p className="text-xs text-zinc-500 mt-0.5 break-words">{meeting.attendeeRole}</p>
                  )}
                  <p className="text-xs text-zinc-400 mt-1 font-medium break-words">{meeting.title}</p>
                </div>
              </div>

              {/* Middle: Time & Platform */}
              <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 pl-15 lg:pl-0 shrink-0">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="text-[#111111] font-medium tabular-nums">{meeting.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  <span className="tabular-nums">{meeting.time}</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-100 border border-black/[0.06] text-zinc-700 text-[11px] font-medium">
                  <Video className="w-3 h-3 text-zinc-500" />
                  <span>{meeting.platform}</span>
                </div>
              </div>

              {/* Right: Status Pill & Action */}
              <div className="flex items-center gap-2.5 pl-15 lg:pl-0 self-start lg:self-center shrink-0">
                <span className={`px-2.5 py-1 text-[11px] font-medium rounded-full border ${
                  meeting.status === 'Prepared'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : meeting.status === 'In Progress'
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-zinc-100 border-black/[0.06] text-zinc-600'
                }`}>
                  {meeting.status}
                </span>

                <button
                  onClick={() => viewMeetingPrep(meeting.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors flex items-center gap-1.5 ${
                    meeting.status === 'Prepared'
                      ? 'bg-[#111111] hover:bg-zinc-800 text-white shadow-xs'
                      : 'bg-white hover:bg-zinc-100 text-[#111111] border border-black/[0.08]'
                  }`}
                >
                  <span>{meeting.status === 'Prepared' ? 'View Dossier' : 'Details'}</span>
                  {meeting.status === 'Prepared' && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
