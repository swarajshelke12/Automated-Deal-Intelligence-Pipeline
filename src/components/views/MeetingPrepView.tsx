import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  FileText,
  Mail,
  ListChecks,
  Calendar,
  Clock,
  Video,
  ArrowLeft,
  Copy,
  Check,
  ExternalLink,
  MessageSquare
} from 'lucide-react';
import { LinkedInIcon } from '../common/Icons';

const isImageUrl = (val?: string) =>
  Boolean(val && (val.startsWith('http') || val.startsWith('data:') || val.startsWith('/')));

export const MeetingPrepView: React.FC = () => {
  const { meetings, selectedMeetingId, setSelectedMeetingId, setCurrentScreen, showToast, credentials, testWhatsAppAlert } = useApp();
  const [copied, setCopied] = useState(false);
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);

  const currentMeeting = meetings.find(m => m.id === selectedMeetingId) ?? meetings[0];
  const brief = currentMeeting?.brief;

  const formatBriefForWhatsApp = () => {
    if (!brief || !currentMeeting) return '';
    return `🎯 *Executive Meeting Brief: ${currentMeeting.attendeeName}*\n🏢 *Company:* ${currentMeeting.attendeeCompany} (${currentMeeting.attendeeRole})\n⏰ *Time:* ${currentMeeting.date} at ${currentMeeting.time}\n\n📌 *Objective & Overview:*\n${brief.summary}\n\n📧 *Email Context:*\n${brief.emailSummary}\n\n💼 *LinkedIn Insights:*\n${brief.linkedinInsights}\n\n💡 *Talking Points:*\n${brief.talkingPoints.map((tp, i) => `${i + 1}. ${tp}`).join('\n')}\n\n— _AI Executive Briefing Pipeline engineered by Swaraj Shelke_`;
  };

  const handleSendToWhatsApp = async () => {
    if (!brief || !currentMeeting) return;
    const formattedText = formatBriefForWhatsApp();

    if (!credentials.whatsAppBusinessId || !credentials.whatsAppAccessToken) {
      const url = `https://wa.me/?text=${encodeURIComponent(formattedText)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      showToast('Opened briefing in WhatsApp Web / App', 'info');
      return;
    }

    setIsSendingWhatsApp(true);
    await testWhatsAppAlert(credentials.whatsAppRecipientPhone, formattedText);
    setIsSendingWhatsApp(false);
  };

  const handleOpenDirectWhatsApp = () => {
    if (!brief || !currentMeeting) return;
    const formattedText = formatBriefForWhatsApp();
    const recipient = credentials.whatsAppRecipientPhone ? credentials.whatsAppRecipientPhone.replace(/\D/g, '') : '';
    const url = recipient
      ? `https://wa.me/${recipient}?text=${encodeURIComponent(formattedText)}`
      : `https://wa.me/?text=${encodeURIComponent(formattedText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = () => {
    if (!brief || !currentMeeting) return;
    const text = `Meeting Brief: ${currentMeeting.attendeeName} (${currentMeeting.attendeeCompany})\n\nObjective:\n${brief.summary}\n\nEmail Context:\n${brief.emailSummary}\n\nLinkedIn Insights:\n${brief.linkedinInsights}\n\nTalking Points:\n${brief.talkingPoints.map((tp, i) => `${i + 1}. ${tp}`).join('\n')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!currentMeeting) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="studio-card rounded-3xl p-4 sm:p-5 flex items-center gap-3">
          <button
            onClick={() => setCurrentScreen('meetings')}
            className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-[#111111] transition-colors"
            title="Back to Meetings"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display text-base font-bold text-[#111111]">Meeting Preparation Dossier</h1>
            <p className="text-xs text-zinc-500">Autonomous research synthesized for executive review</p>
          </div>
        </div>

        <div className="studio-card rounded-3xl p-16 text-center">
          <div className="w-12 h-12 rounded-full bg-zinc-100 border border-black/[0.06] flex items-center justify-center mx-auto mb-4">
            <FileText className="w-5 h-5 text-zinc-400" />
          </div>
          <h3 className="text-sm font-semibold text-[#111111] mb-2">No meetings available</h3>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
            Dossiers will appear here once your Google Calendar is connected and the workflow has run. Configure your credentials to get started.
          </p>
          <button
            onClick={() => setCurrentScreen('connections')}
            className="mt-5 px-4 py-2 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium transition-colors"
          >
            Go to Connections / Setup
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Navigation & Meeting Switcher Bar */}
      <div className="studio-card rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setCurrentScreen('meetings')}
            className="p-2 rounded-full bg-zinc-100 hover:bg-zinc-200 text-[#111111] transition-colors shrink-0"
            title="Back to Meetings list"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-display text-base font-bold text-[#111111]">Meeting Preparation Dossier</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 border border-emerald-200 text-emerald-700">
                Auto-Synced by n8n
              </span>
            </div>
            <p className="text-xs text-zinc-500 truncate">
              Generated automatically 60 mins before call
            </p>
          </div>
        </div>

        {/* Meeting Switcher Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          <span className="text-xs text-zinc-400 mr-1 hidden sm:inline">Session:</span>
          {meetings.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedMeetingId(m.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                currentMeeting.id === m.id
                  ? 'bg-[#111111] text-white shadow-xs'
                  : 'bg-zinc-100 text-zinc-600 hover:text-[#111111] hover:bg-zinc-200/70'
              }`}
            >
              <span>{m.attendeeName.split(' ')[0]}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${
                m.status === 'Prepared' ? 'bg-emerald-500' : m.status === 'In Progress' ? 'bg-amber-500' : 'bg-zinc-400'
              }`} />
            </button>
          ))}
        </div>
      </div>

      {/* Attendee Executive Profile Banner */}
      <div className="studio-card rounded-3xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {isImageUrl(currentMeeting.attendeeAvatar) ? (
              <img
                src={currentMeeting.attendeeAvatar}
                alt={currentMeeting.attendeeName}
                className="w-14 h-14 rounded-full object-cover border border-black/[0.08] shrink-0"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-[#111111] text-white flex items-center justify-center text-base font-bold shrink-0">
                {(currentMeeting.attendeeAvatar || currentMeeting.attendeeName || '?').slice(0, 2).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-display text-xl font-bold text-[#111111] break-words">
                  {currentMeeting.attendeeName}
                </h2>
                <span className={`px-2.5 py-0.5 text-[11px] font-medium rounded-full border ${
                  currentMeeting.status === 'Prepared'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : currentMeeting.status === 'In Progress'
                    ? 'bg-amber-50 border-amber-200 text-amber-700'
                    : 'bg-zinc-100 border-black/[0.06] text-zinc-600'
                }`}>
                  {currentMeeting.status}
                </span>
              </div>
              {(currentMeeting.attendeeRole || currentMeeting.attendeeCompany) && (
                <p className="text-xs text-zinc-600 mt-0.5 break-words">
                  {currentMeeting.attendeeRole}
                  {currentMeeting.attendeeRole && currentMeeting.attendeeCompany ? ' at ' : ''}
                  <span className="text-[#111111] font-semibold">{currentMeeting.attendeeCompany}</span>
                </p>
              )}
              <div className="flex items-center gap-3 mt-1 flex-wrap">
                <p className="text-xs text-zinc-400 font-mono break-all">{currentMeeting.attendeeEmail}</p>
                {currentMeeting.attendeeLinkedIn && (
                  <a
                    href={currentMeeting.attendeeLinkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[11px] text-zinc-500 hover:text-[#111111] transition-colors"
                  >
                    <LinkedInIcon className="w-3 h-3" />
                    <span>LinkedIn</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-2 text-xs text-zinc-500 shrink-0">
            <div className="flex items-center gap-2 tabular-nums">
              <Calendar className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-[#111111] font-medium">{currentMeeting.date}</span>
              <span>•</span>
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              <span>{currentMeeting.time}</span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="flex items-center gap-1 text-zinc-600">
                <Video className="w-3.5 h-3.5 text-zinc-400" />
                {currentMeeting.platform}
              </span>
              {brief && (
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  <button
                    onClick={handleSendToWhatsApp}
                    disabled={isSendingWhatsApp}
                    className="px-3 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-medium border border-emerald-200 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>{isSendingWhatsApp ? 'Dispatching...' : 'Send to WhatsApp'}</span>
                  </button>
                  <button
                    onClick={handleOpenDirectWhatsApp}
                    className="px-3 py-1 rounded-full bg-zinc-100 hover:bg-zinc-200 text-[#111111] text-xs font-medium transition-colors flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3 text-zinc-500" />
                    <span>Open in Web</span>
                  </button>
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1 rounded-full bg-[#111111] hover:bg-zinc-800 text-white text-xs font-medium transition-colors flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Intelligence Sections */}
      {brief ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* 01: Meeting Objective */}
          <div className="studio-card rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.06]">
                <div className="flex items-center gap-2.5 text-[#111111] font-semibold text-sm">
                  <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-[#111111]">
                    <FileText className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-display">Meeting Objective &amp; Overview</h3>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">01</span>
              </div>
              <p className="mt-4 text-xs text-zinc-600 leading-relaxed">{brief.summary}</p>
            </div>
            <div className="mt-5 pt-3 border-t border-black/[0.05] flex items-center justify-between text-[11px] text-zinc-400">
              <span>Synthesized via AI Automation</span>
              <span className="text-emerald-600 font-medium">Ready for review</span>
            </div>
          </div>

          {/* 02: Email Summary */}
          <div className="studio-card rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.06]">
                <div className="flex items-center gap-2.5 text-[#111111] font-semibold text-sm">
                  <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-[#111111]">
                    <Mail className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-display">Email Correspondence Summary</h3>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">02</span>
              </div>
              <p className="mt-4 text-xs text-zinc-600 leading-relaxed">{brief.emailSummary}</p>
            </div>
            <div className="mt-5 pt-3 border-t border-black/[0.05] flex items-center justify-between text-[11px] text-zinc-400">
              <span>Source: Google Workspace Inbox Sync</span>
              <span className="text-zinc-600 font-medium">Latest thread distilled</span>
            </div>
          </div>

          {/* 03: LinkedIn Insights */}
          <div className="studio-card rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.06]">
                <div className="flex items-center gap-2.5 text-[#111111] font-semibold text-sm">
                  <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-[#111111]">
                    <LinkedInIcon className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-display">LinkedIn &amp; Background Insights</h3>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">03</span>
              </div>
              <p className="mt-4 text-xs text-zinc-600 leading-relaxed">{brief.linkedinInsights}</p>
            </div>
            <div className="mt-5 pt-3 border-t border-black/[0.05] flex items-center justify-between text-[11px] text-zinc-400">
              <span>Source: Apify Profile Enrichment</span>
              <span className="text-zinc-600 font-medium">Public profile verified</span>
            </div>
          </div>

          {/* 04: Talking Points */}
          <div className="studio-card rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3.5 border-b border-black/[0.06]">
                <div className="flex items-center gap-2.5 text-[#111111] font-semibold text-sm">
                  <div className="w-7 h-7 rounded-full bg-zinc-100 flex items-center justify-center text-[#111111]">
                    <ListChecks className="w-3.5 h-3.5" />
                  </div>
                  <h3 className="font-display">Recommended Talking Points</h3>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">04</span>
              </div>
              <ul className="mt-4 space-y-2.5">
                {brief.talkingPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-2.5 text-xs text-zinc-600">
                    <span className="w-5 h-5 rounded-full bg-[#111111] text-white font-mono text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5 pt-3 border-t border-black/[0.05] flex items-center justify-between text-[11px] text-zinc-400">
              <span>Included in WhatsApp dispatch</span>
              <span className="text-emerald-600 font-medium">4 Key Drivers</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="studio-card rounded-3xl p-12 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-600 mb-4">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
          <h3 className="font-display text-sm font-bold text-[#111111]">
            {currentMeeting.status === 'In Progress' ? 'Preparation In Progress' : 'Preparation Scheduled'}
          </h3>
          <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
            The automated pipeline will scan {currentMeeting.attendeeName}&apos;s LinkedIn profile and previous correspondence 60 minutes before the meeting ({currentMeeting.time}) and send your briefing card to WhatsApp.
          </p>
        </div>
      )}
    </div>
  );
};
