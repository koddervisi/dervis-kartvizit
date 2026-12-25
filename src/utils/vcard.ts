export interface CardData {
  fullName: string;
  jobTitle: string;
  company: string;
  phone: string;
  email: string;
  website: string;
  location: string;
  instagram: string;
}

export type CardThemeId = 'cobalt' | 'obsidian_gold' | 'emerald' | 'ivory' | 'copper' | 'royal';

export interface CardTheme {
  id: CardThemeId;
  bgStart: string;
  bgEnd: string;
  accent: string;
  textPrimary: string;
  textMuted: string;
  qrBg: string;
  qrFg: string;
  border: string;
}

export const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  cobalt: {
    id: 'cobalt',
    bgStart: '#0b1530',
    bgEnd: '#0f172a',
    accent: '#38bdf8',
    textPrimary: '#f8fafc',
    textMuted: '#94a3b8',
    qrBg: '#ffffff',
    qrFg: '#0b1530',
    border: 'rgba(56,189,248,0.35)',
  },
  obsidian_gold: {
    id: 'obsidian_gold',
    bgStart: '#141210',
    bgEnd: '#09090b',
    accent: '#f59e0b',
    textPrimary: '#fafaf9',
    textMuted: '#a8a29e',
    qrBg: '#fffbeb',
    qrFg: '#141210',
    border: 'rgba(245,158,11,0.45)',
  },
  emerald: {
    id: 'emerald',
    bgStart: '#062119',
    bgEnd: '#0a1412',
    accent: '#10b981',
    textPrimary: '#ecfdf5',
    textMuted: '#86efac',
    qrBg: '#ffffff',
    qrFg: '#062119',
    border: 'rgba(16,185,129,0.4)',
  },
  ivory: {
    id: 'ivory',
    bgStart: '#fafaf9',
    bgEnd: '#e7e5e4',
    accent: '#1d4ed8',
    textPrimary: '#18181b',
    textMuted: '#52525b',
    qrBg: '#ffffff',
    qrFg: '#18181b',
    border: 'rgba(24,24,27,0.16)',
  },
  copper: {
    id: 'copper',
    bgStart: '#23140e',
    bgEnd: '#120a07',
    accent: '#fb923c',
    textPrimary: '#fff7ed',
    textMuted: '#fdba74',
    qrBg: '#ffffff',
    qrFg: '#23140e',
    border: 'rgba(251,146,60,0.4)',
  },
  royal: {
    id: 'royal',
    bgStart: '#1e1038',
    bgEnd: '#0f0a1d',
    accent: '#a78bfa',
    textPrimary: '#f5f3ff',
    textMuted: '#c4b5fd',
    qrBg: '#ffffff',
    qrFg: '#1e1038',
    border: 'rgba(167,139,250,0.4)',
  },
};

function escapeVCard(val: string): string {
  return val.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

export function buildVCardString(data: CardData): string {
  const name = data.fullName.trim() || 'Kod Dervişi';
  const parts = name.split(/\s+/);
  const last = parts.length > 1 ? parts[parts.length - 1] : '';
  const first = parts.length > 1 ? parts.slice(0, -1).join(' ') : parts[0];

  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeVCard(last)};${escapeVCard(first)};;;`,
    `FN:${escapeVCard(name)}`,
  ];
  if (data.company.trim()) lines.push(`ORG:${escapeVCard(data.company.trim())}`);
  if (data.jobTitle.trim()) lines.push(`TITLE:${escapeVCard(data.jobTitle.trim())}`);
  if (data.phone.trim()) lines.push(`TEL;TYPE=CELL,VOICE:${data.phone.trim().replace(/\s+/g, '')}`);
  if (data.email.trim()) lines.push(`EMAIL;TYPE=INTERNET,WORK:${data.email.trim()}`);
  if (data.website.trim()) {
    const url = /^https?:\/\//i.test(data.website.trim())
      ? data.website.trim()
      : `https://${data.website.trim()}`;
    lines.push(`URL:${url}`);
  }
  if (data.location.trim()) lines.push(`ADR;TYPE=WORK:;;${escapeVCard(data.location.trim())};;;;`);
  if (data.instagram.trim()) {
    const handle = data.instagram.trim().replace(/^@/, '');
    lines.push(`NOTE:Instagram @${handle}`);
  }
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'KD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function slugifyFilename(fullName: string): string {
  const map: Record<string, string> = {
    ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', İ: 'i', ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u',
  };
  const ascii = fullName
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return ascii || 'kartvizit';
}
