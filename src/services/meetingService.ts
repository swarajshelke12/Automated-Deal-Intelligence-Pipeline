import type { Meeting } from '../types';

const getSupabaseConfig = () => {
  const url = ((import.meta as any).env?.VITE_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const key = ((import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '').trim();
  return { url, key };
};

export const isSupabaseConfigured = (): boolean => {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key);
};

// Zero-dependency Supabase REST read (table: meeting_preps)
export async function fetchMeetingsFromDb(): Promise<Meeting[] | null> {
  const { url, key } = getSupabaseConfig();
  if (!url || !key) return null;

  const res = await fetch(`${url}/rest/v1/meeting_preps?select=*&order=created_at.desc`, {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
  });

  if (!res.ok) {
    throw new Error(`Supabase returned HTTP ${res.status}`);
  }

  const rows: any[] = await res.json();
  return rows.map((row) => ({
    id: String(row.id || row.event_id),
    title: row.title || 'Untitled Meeting',
    attendeeName: row.attendee_name || '',
    attendeeRole: row.attendee_role || '',
    attendeeCompany: row.attendee_company || '',
    attendeeEmail: row.attendee_email || '',
    attendeeLinkedIn: row.attendee_linkedin || '',
    attendeeAvatar: row.attendee_avatar || '',
    date: row.date || '',
    time: row.time || '',
    platform: row.platform === 'Zoom' || row.platform === 'Microsoft Teams' ? row.platform : 'Google Meet',
    meetingUrl: row.meeting_url || '',
    status: row.status === 'Prepared' ? 'Prepared' : row.status === 'In Progress' ? 'In Progress' : 'Scheduled',
    brief: row.summary || row.email_summary || row.linkedin_insights || (Array.isArray(row.talking_points) && row.talking_points.length)
      ? {
          summary: row.summary || '',
          emailSummary: row.email_summary || '',
          linkedinInsights: row.linkedin_insights || '',
          talkingPoints: Array.isArray(row.talking_points) ? row.talking_points : [],
        }
      : undefined,
  }));
}
