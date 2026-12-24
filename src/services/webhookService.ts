import type { Meeting } from '../types';

const WEBHOOK_PATH = '/webhook/automated_call_report';

export interface SyncResult {
  success: boolean;
  message: string;
  meetings?: Meeting[];
}

function parseBriefingText(text: string): Partial<Meeting> | null {
  if (!text || typeof text !== 'string') return null;
  const pick = (label: string) =>
    text.match(new RegExp(`\\*${label}:\\*\\s*(.+)`, 'i'))?.[1]?.trim() || '';

  const title = pick('Meeting');
  const schedule = pick('Schedule');
  const link = pick('Link');
  const attendeeRaw = pick('Attendee');
  const linkedin = pick('LinkedIn');
  const priorEmail = pick('Prior Correspondence');
  const actionItems = pick('Action Items') || pick('Relevance & Action Items');
  const talkingRaw = pick('Key Talking Points');

  if (!title && !attendeeRaw && !priorEmail && !talkingRaw) return null;

  const attendeeMatch = attendeeRaw.match(/^([^(]+?)(?:\s*\(([^)]+)\))?$/);
  const talkingPoints = [
    ...(actionItems ? [`Action: ${actionItems}`] : []),
    ...talkingRaw.split(/\s*[;|]\s*/).map((s) => s.trim()).filter(Boolean),
  ];

  return {
    title,
    attendeeName: (attendeeMatch?.[1] || attendeeRaw).trim(),
    attendeeEmail: (attendeeMatch?.[2] || '').trim(),
    attendeeLinkedIn: (linkedin.match(/https?:\/\/\S+/i)?.[0] || '').trim(),
    date: schedule,
    time: '',
    meetingUrl: /^https?:\/\//i.test(link) ? link : '',
    brief: {
      summary: title ? `Pre-meeting briefing for ${title}` : text.trim(),
      emailSummary: priorEmail,
      linkedinInsights: linkedin,
      talkingPoints,
    },
  };
}

function normalizeMeeting(item: any, index: number): Meeting {
  const rawText = typeof item?.text === 'string' ? item.text : typeof item?.output === 'string' ? item.output : '';
  const parsed = rawText ? parseBriefingText(rawText) : null;
  const src = parsed ? { ...parsed, ...item, brief: item.brief || parsed.brief } : item;
  const b = src.brief || (src.talkingPoints ? src : null);

  return {
    id: String(src.id || src._id || `meeting-${index}-${src.attendeeName || src.title || Date.now()}`),
    title: src.title || src.summary || 'Untitled Meeting',
    attendeeName: src.attendeeName || src.name || '',
    attendeeRole: src.attendeeRole || src.role || '',
    attendeeCompany: src.attendeeCompany || src.company || '',
    attendeeEmail: src.attendeeEmail || src.email || '',
    attendeeLinkedIn: src.attendeeLinkedIn || src.linkedin || '',
    attendeeAvatar: src.attendeeAvatar || '',
    date: src.date || '',
    time: src.time || '',
    platform: src.platform === 'Zoom' || src.platform === 'Microsoft Teams' ? src.platform : 'Google Meet',
    meetingUrl: src.meetingUrl || src.hangoutLink || '',
    status: b ? 'Prepared' : 'Scheduled',
    brief: b
      ? {
          summary: b.summary || '',
          emailSummary: b.emailSummary || '',
          linkedinInsights: b.linkedinInsights || '',
          talkingPoints: Array.isArray(b.talkingPoints) ? b.talkingPoints : [],
        }
      : undefined,
  };
}

export async function triggerMeetingSync(): Promise<SyncResult> {
  const envUrl = ((import.meta as any).env?.VITE_N8N_WEBHOOK_URL || '').trim();
  const url = envUrl && envUrl.startsWith('/') ? envUrl : WEBHOOK_PATH;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'sync_meetings', timestamp: new Date().toISOString() }),
    });
    if (!res.ok) return { success: false, message: `n8n returned HTTP ${res.status} from ${url}.` };

    const raw = await res.text();
    let data: any = null;
    try { data = JSON.parse(raw); } catch { data = raw.trim() ? { text: raw.trim() } : null; }

    if (data?.message === 'Workflow was started') {
      return {
        success: false,
        message: 'n8n responded immediately. Set CRM Webhook Respond to "Using \'Respond to Webhook\' Node".',
      };
    }

    const list = Array.isArray(data)
      ? data
      : data?.meetings || data?.data || data?.items || (data?.text || data?.output ? [data] : []);
    const meetings = list.map((m: any, i: number) => normalizeMeeting(m, i));

    return {
      success: true,
      message: meetings.length > 0 ? `Synced ${meetings.length} meeting(s) from n8n.` : 'n8n responded with 0 meetings.',
      meetings,
    };
  } catch (err: any) {
    return { success: false, message: `Failed to reach ${url}: ${err?.message || 'Network error'}` };
  }
}
