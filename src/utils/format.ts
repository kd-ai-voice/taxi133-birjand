const faDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

/** Converts English digits in a string/number to Persian digits. */
export function toFaDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => faDigits[Number(d)]);
}

/** Formats a number with thousands separators, in Persian digits. */
export function formatNumber(value: number): string {
  return toFaDigits(Math.round(value).toLocaleString('en-US'));
}

/** Formats a Toman amount, e.g. 45000 -> "۴۵,۰۰۰ تومان" */
export function formatCurrency(value: number): string {
  return `${formatNumber(value)} تومان`;
}

/** Formats km distance, e.g. 4.2 -> "۴.۲ کیلومتر" */
export function formatDistance(km: number): string {
  return `${toFaDigits(km.toFixed(1))} کیلومتر`;
}

/** Formats minutes, e.g. 6 -> "۶ دقیقه" */
export function formatMinutes(min: number): string {
  return `${toFaDigits(Math.round(min))} دقیقه`;
}

/** Formats an ISO date string into Persian-digit local time HH:MM */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return toFaDigits(`${h}:${m}`);
}

/** Formats an ISO date string into Persian-digit date (fa-IR calendar) */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  try {
    return new Intl.DateTimeFormat('fa-IR', { month: 'long', day: 'numeric' }).format(d);
  } catch {
    return toFaDigits(d.toLocaleDateString());
  }
}

/** Formats a short relative-ish label combining date + time for lists */
export function formatDateTime(iso: string): string {
  return `${formatDate(iso)} - ${formatTime(iso)}`;
}

export function initials(first: string, last: string): string {
  return `${first?.[0] ?? ''}${last?.[0] ?? ''}`;
}
