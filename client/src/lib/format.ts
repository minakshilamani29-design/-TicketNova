export const currency = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

export const formatDate = (date: string, options?: Intl.DateTimeFormatOptions) => {
  if (!date) return '—';
  const parsed = new Date(`${date.length === 10 ? date + 'T12:00:00' : date}`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString('en-IN', options ?? { day: 'numeric', month: 'short', year: 'numeric' });
};

export const formatDateTime = (iso: string) => {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const normalizePhone = (input: string): string | null => {
  const cleaned = String(input ?? '').trim().replace(/[\s().-]/g, '');
  if (cleaned.startsWith('+')) {
    const digits = cleaned.slice(1);
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }
  if (/^[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned}`;
  if (/^91[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned.slice(2)}`;
  if (/^[1-9]\d{7,14}$/.test(cleaned)) return `+${cleaned}`;
  return null;
};

export const maskPhone = (phone: string): string => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `XXXXXX${digits.slice(-4)}`;
};

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const addDaysISO = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

export const generateReference = (category: string) => {
  const prefix = category.slice(0, 3).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `TN-${prefix}-${stamp}${rand}`;
};

export const categoryLabel: Record<string, string> = {
  movie: 'Movie',
  flight: 'Flight',
  train: 'Train',
  bus: 'Bus',
  event: 'Event',
};

export const categoryRoute: Record<string, string> = {
  movie: '/movies',
  flight: '/flights',
  train: '/trains',
  bus: '/buses',
  event: '/events',
};

export const discountForCoupon = (
  coupon: { discountType: 'percent' | 'flat'; value: number; minAmount: number; maxDiscount?: number },
  subtotal: number,
) => {
  if (subtotal < coupon.minAmount) return 0;
  const raw = coupon.discountType === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  return Math.min(raw, coupon.maxDiscount ?? Infinity, subtotal);
};
