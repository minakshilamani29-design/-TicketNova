/** Normalise user-entered phone numbers to E.164 so registration and OTP delivery match. */
export function normalizePhone(input) {
  const raw = String(input ?? '').trim();
  const cleaned = raw.replace(/[\s().-]/g, '');
  if (cleaned.startsWith('+')) {
    const digits = cleaned.slice(1);
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }
  if (/^[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned}`;
  if (/^91[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned.slice(2)}`;
  if (/^[1-9]\d{7,14}$/.test(cleaned)) return `+${cleaned}`;
  return null;
}

/** Hide everything except the last 4 digits in API responses and logs. */
export function maskPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `XXXXXX${digits.slice(-4)}`;
}
