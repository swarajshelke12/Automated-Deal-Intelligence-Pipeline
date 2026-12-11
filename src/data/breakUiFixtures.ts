import type { Meeting } from '../types';

export type BreakUiMode = 'demo' | 'worst' | 'empty';

export const demoMeetings: Meeting[] = [
  {
    id: 'demo-1',
    title: 'Q4 Global Retail Expansion Sync',
    attendeeName: 'Marcus Vance',
    attendeeRole: 'VP of Global Merchandising',
    attendeeCompany: 'Apex Athletics',
    attendeeEmail: 'marcus.vance@apexathletics.com',
    attendeeAvatar: 'MV',
    date: '2026-12-12',
    time: '10:00 AM',
    platform: 'Google Meet',
    status: 'Prepared',
  },
  {
    id: 'demo-2',
    title: 'AI Supply Chain Telemetry Review',
    attendeeName: 'Elena Rostova',
    attendeeRole: 'Head of Supply Chain',
    attendeeCompany: 'Stride Labs',
    attendeeEmail: 'elena@stridelabs.io',
    attendeeAvatar: 'ER',
    date: '2026-12-12',
    time: '02:30 PM',
    platform: 'Zoom',
    status: 'In Progress',
  },
];

export const worstCaseMeetings: Meeting[] = [
  {
    id: 'worst-1',
    title: 'Global Omnichannel Retail & Direct-to-Consumer Flagship Architecture Alignment — EMEA / APAC / LATAM',
    attendeeName: 'Aleksandra Wiśniewska-Kowalczyk',
    attendeeRole: 'Senior Vice President of Global Omnichannel Retail & Digital Transformation Strategy',
    attendeeCompany: 'Northwind Industries Holdings International GmbH & Co. KG',
    attendeeEmail: 'bartholomew.fitzgerald@northwind-industries-holdings-international.example.com',
    attendeeAvatar: 'AW',
    date: '2026-12-12',
    time: '08:00 AM',
    platform: 'Google Meet',
    status: 'Prepared',
  },
  {
    id: 'worst-2',
    title: '1:1',
    attendeeName: 'Jo',
    attendeeRole: '',
    attendeeCompany: '',
    attendeeEmail: 'j@x.co',
    attendeeAvatar: 'J',
    date: '2026-12-12',
    time: '09:15 AM',
    platform: 'Microsoft Teams',
    status: 'Scheduled',
  },
  {
    id: 'worst-3',
    title: '🇯🇵 東京・グローバル戦略会議 — Q4 Executive Performance & Telemetry Sync 🚀',
    attendeeName: 'محمد بن عبدالله آل سعود',
    attendeeRole: 'Chief Operating Officer',
    attendeeCompany: 'Global Enterprise Ventures (1,284 members)',
    attendeeEmail: 'executive.briefings+priority-vip-2026@global-enterprise-ventures.co.uk',
    attendeeAvatar: 'MA',
    date: '2026-12-12',
    time: '04:45 PM',
    platform: 'Google Meet',
    status: 'In Progress',
  },
];

export const emptyMeetings: Meeting[] = [];
