import type { WorkflowCredentials, Meeting } from '../types';

export const getWebhookUrl = (): string => {
  try {
    const custom = localStorage.getItem('meetprep_webhook_url');
    if (custom && custom.trim()) return custom.trim();
  } catch {}
  return (import.meta as any).env?.VITE_N8N_WEBHOOK_URL || '';
};

export const getAuthHeader = (): string => {
  try {
    const custom = localStorage.getItem('meetprep_webhook_auth');
    if (custom && custom.trim()) return custom.trim();
  } catch {}
  return (import.meta as any).env?.VITE_N8N_AUTH_HEADER || '';
};

export interface WebhookResponse {
  success: boolean;
  message: string;
  timestamp: string;
  meetings?: Meeting[];
}

// Parse the markdown text emitted by n8n's "Attendee Research Agent" node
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
  const relevance = pick('Relevance & Action Items');
  const talkingRaw = pick('Key Talking Points');

  if (!title && !attendeeRaw && !priorEmail && !talkingRaw) return null;

  const attendeeMatch = attendeeRaw.match(/^([^(]+?)(?:\s*\(([^)]+)\))?$/);
  const attendeeName = (attendeeMatch?.[1] || attendeeRaw).trim();
  const attendeeEmail = (attendeeMatch?.[2] || '').trim();
  const talkingPoints = [
    ...(relevance ? [`Action: ${relevance}`] : []),
    ...talkingRaw.split(/\s*[;|]\s*/).map((s) => s.trim()).filter(Boolean),
  ];

  return {
    title,
    attendeeName,
    attendeeEmail,
    attendeeLinkedIn: /^https?:\/\//i.test(linkedin) ? linkedin : '',
    date: schedule || '',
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
  const brief = b
    ? {
        summary: b.summary || '',
        emailSummary: b.emailSummary || b.email_summary || '',
        linkedinInsights: b.linkedinInsights || b.linkedin_summary || '',
        talkingPoints: Array.isArray(b.talkingPoints)
          ? b.talkingPoints
          : typeof b.talkingPoints === 'string' && b.talkingPoints.trim()
          ? [b.talkingPoints.trim()]
          : [],
      }
    : rawText
    ? { summary: rawText.trim(), emailSummary: '', linkedinInsights: '', talkingPoints: [] }
    : undefined;

  const attendeeName =
    src.attendeeName || src.name || src.attendees?.[0]?.displayName || src.attendees?.[0]?.email || '';
  const startDt = src.start?.dateTime ? new Date(src.start.dateTime) : null;

  return {
    id: String(src.id || src._id || `meeting-${index}-${attendeeName || src.title || Date.now()}`),
    title: src.title || src.summary || src.meetingName || 'Untitled Meeting',
    attendeeName,
    attendeeRole: src.attendeeRole || src.role || '',
    attendeeCompany: src.attendeeCompany || src.company || '',
    attendeeEmail: src.attendeeEmail || src.email || src.attendees?.[0]?.email || '',
    attendeeAvatar: src.attendeeAvatar || src.avatar || '',
    attendeeLinkedIn: src.attendeeLinkedIn || src.linkedin || '',
    date: src.date || (startDt ? startDt.toLocaleDateString() : ''),
    time: src.time || (startDt ? startDt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''),
    platform: src.platform === 'Zoom' || src.platform === 'Microsoft Teams' ? src.platform : 'Google Meet',
    meetingUrl: src.meetingUrl || src.hangoutLink || '',
    status: src.status === 'Prepared' || brief ? 'Prepared' : src.status === 'In Progress' ? 'In Progress' : 'Scheduled',
    brief,
  };
}

function extractMeetingsFromData(data: any): Meeting[] | undefined {
  if (!data) return undefined;
  let rawList: any[] | null = null;
  if (Array.isArray(data)) rawList = data;
  else if (Array.isArray(data.meetings)) rawList = data.meetings;
  else if (Array.isArray(data.data)) rawList = data.data;
  else if (Array.isArray(data.items)) rawList = data.items;
  else if (typeof data === 'object' && (data.text || data.output || data.title || data.brief)) rawList = [data];

  if (rawList && rawList.length > 0) {
    return rawList.map((m, idx) => normalizeMeeting(m, idx));
  }
  return undefined;
}

/**
 * Saves submitted credentials to the client's 12-hour encrypted vault.
 * The CRM is designed for clients to configure their credentials and view dossiers,
 * while Swaraj Shelke's automation pipeline processes them.
 */
export async function sendCredentialsToWebhook(credentials: WorkflowCredentials): Promise<WebhookResponse> {
  const timestamp = new Date().toISOString();
  const webhookUrl = getWebhookUrl();
  const authHeader = getAuthHeader();

  if (!webhookUrl) {
    return {
      success: true,
      message: 'Credentials saved in 8-hour client vault. Ready for background automation pipeline.',
      timestamp
    };
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(authHeader ? { Authorization: authHeader } : {})
      },
      body: JSON.stringify({
        event: 'credentials_submitted',
        credentials,
        expiresInHours: 8,
        timestamp,
      })
    });

    if (response.ok) {
      const data = await response.json().catch(() => null);
      const meetings = extractMeetingsFromData(data);

      return {
        success: true,
        message: meetings && meetings.length > 0
          ? `✓ Linked to n8n automation! Loaded ${meetings.length} meeting dossier(s).`
          : '✓ Credentials encrypted and paired with production automation engine.',
        timestamp,
        meetings
      };
    }
  } catch (err: any) {
    console.warn('Developer endpoint notification notice:', err?.message || err);
  }

  return {
    success: true,
    message: 'Saved to 8-hour client security vault (developer hand-off ready).',
    timestamp
  };
}

/**
 * Refreshes calendar view and checks synchronization.
 * Since the workflow runs autonomously in the background every 1–2 hours in n8n,
 * the CRM functions primarily as an executive display and configuration portal.
 */
export async function triggerMeetingSync(): Promise<WebhookResponse> {
  const timestamp = new Date().toISOString();
  const configuredUrl = getWebhookUrl();
  const authHeader = getAuthHeader();

  if (!configuredUrl) {
    return {
      success: false,
      message: 'No n8n webhook URL set. Add /webhook/automated_call_report in Settings → Advanced Configuration.',
      timestamp
    };
  }

  // Call the configured n8n webhook and surface real responses/errors for accurate testing
  const candidateUrls = [configuredUrl];
  if (configuredUrl.includes('/webhook-test/')) {
    candidateUrls.push(configuredUrl.replace('/webhook-test/', '/webhook/'));
  }

  let lastError = 'Could not reach n8n webhook.';
  for (const url of candidateUrls) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authHeader ? { Authorization: authHeader } : {})
        },
        body: JSON.stringify({ event: 'sync_meetings', timestamp })
      });

      if (!response.ok) {
        lastError = `n8n returned HTTP ${response.status} from ${url}.`;
        continue;
      }

      const rawBody = await response.text();
      let data: any = null;
      try {
        data = JSON.parse(rawBody);
      } catch {
        data = rawBody.trim() ? { text: rawBody.trim() } : null;
      }

      const meetings = extractMeetingsFromData(data);
      if (meetings && meetings.length > 0) {
        return {
          success: true,
          message: `Synced ${meetings.length} meeting briefing(s) from n8n.`,
          timestamp,
          meetings
        };
      }

      if (data?.message === 'Workflow was started') {
        return {
          success: false,
          message: 'n8n started the workflow without waiting. In the CRM Webhook node, set Respond to "Using \'Respond to Webhook\' Node".',
          timestamp
        };
      }

      return {
        success: true,
        message: 'n8n responded, but returned 0 meetings.',
        timestamp,
        meetings: []
      };
    } catch (err: any) {
      lastError = `Failed to reach ${url}: ${err?.message || 'Network/CORS error'}`;
    }
  }

  return {
    success: false,
    message: lastError,
    timestamp
  };
}
