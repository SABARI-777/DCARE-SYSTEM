/**
 * YRP-style Day-First Date, DateTime, Relative Time & Currency Formatters
 * Consistent DD-MM-YYYY display across all lists, forms, details, and audit logs.
 */

const ISO_PATTERN = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{1,2}))?)?/;
const DISPLAY_PATTERN = /^(\d{2})-(\d{2})-(\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{1,2}))?)?/;
const EMBEDDED_ISO = /(?<![\w-])(\d{4})-(\d{2})-(\d{2})(?![\w-])/g;
const TYPED_DATE = /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](\d{2}|\d{4})$/;
const DAY_MS = 86400000;

const pad = (v) => String(v ?? 0).padStart(2, '0');

export function getDateParts(value) {
  if (!value) return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return {
      year: String(value.getFullYear()),
      month: pad(value.getMonth() + 1),
      day: pad(value.getDate()),
      hour: pad(value.getHours()),
      minute: pad(value.getMinutes()),
      second: pad(value.getSeconds()),
      hasTime: true
    };
  }
  const str = String(value).trim();
  // Handle ISO timestamps with Z / timezone offset via local Date
  if (str.includes('T') && (str.endsWith('Z') || /[+-]\d{2}:?\d{2}$/.test(str))) {
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      return getDateParts(parsed);
    }
  }
  const iso = str.match(ISO_PATTERN);
  const disp = iso ? null : str.match(DISPLAY_PATTERN);
  const m = iso || disp;
  if (!m) return null;
  const [year, month, day] = iso ? [m[1], m[2], m[3]] : [m[3], m[2], m[1]];
  return {
    year,
    month,
    day,
    hour: pad(m[4]),
    minute: m[5] || '00',
    second: pad(m[6]),
    hasTime: Boolean(m[4])
  };
}

/** Formats any date/ISO string as DD-MM-YYYY (e.g. 10-08-2026). */
export function formatDate(value, fallback = '—') {
  if (value === null || value === undefined || value === '') return fallback;
  const p = getDateParts(value);
  if (!p) return String(value);
  return `${p.day}-${p.month}-${p.year}`;
}

/** Formats any datetime as DD-MM-YYYY HH:mm (24h). */
export function formatDateTime(value, { seconds = false, fallback = '—' } = {}) {
  if (value === null || value === undefined || value === '') return fallback;
  const p = getDateParts(value);
  if (!p) return String(value);
  const d = `${p.day}-${p.month}-${p.year}`;
  if (!p.hasTime) return d;
  return `${d} ${p.hour}:${p.minute}${seconds ? `:${p.second}` : ''}`;
}

/** Compact relative timestamp ("now", "5m ago", "2h ago", "3d ago"). */
export function prettyDate(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diffSec < 0) return formatDate(date);
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / (DAY_MS / 1000));
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return formatDate(date);
}

/** Rewrites ISO YYYY-MM-DD dates inside descriptions to DD-MM-YYYY. */
export function formatDatesInText(text) {
  if (!text) return text;
  return String(text).replace(EMBEDDED_ISO, (_, y, m, d) => `${d}-${m}-${y}`);
}

/** Parses typed DD-MM-YYYY / DD/MM/YYYY / DD.MM.YYYY into ISO YYYY-MM-DD. */
export function parseDisplayToIso(text) {
  const s = String(text ?? '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(TYPED_DATE);
  if (!m) return '';
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3].length === 2 ? `20${m[3]}` : m[3]);
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return '';
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** Formats currency cleanly with tabular precision. */
export function formatCurrency(value, fallback = '—') {
  if (value === null || value === undefined || value === '') return fallback;
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return `$${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Converts backend enum strings like ENHANCED_REVIEW into "Enhanced Review". */
export function formatEnumLabel(value) {
  if (!value) return '—';
  return String(value)
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
