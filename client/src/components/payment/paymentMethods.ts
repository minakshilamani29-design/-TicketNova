import {
  PAYMENT_METHOD_GROUPS,
  PAYMENT_PREFERENCE_KEY,
  type PaymentIconId,
  type PaymentMethodGroupId,
} from '../../lib/paymentCatalog';

export {
  PAYMENT_METHOD_GROUPS,
  PAYMENT_PREFERENCE_KEY,
  LIVE_PAYMENTS_NOTICE,
  PAYMENT_GATEWAY_NOTICE,
  DEMO_CHECKOUT_LABEL,
  CONVENIENCE_FEE,
} from '../../lib/paymentCatalog';
export type {
  PaymentIconId,
  PaymentMethodGroup,
  PaymentMethodGroupId,
  PaymentOption,
} from '../../lib/paymentCatalog';

export interface PaymentMethodSelection {
  groupId: PaymentMethodGroupId;
  groupLabel: string;
  optionId: string;
  label: string;
  icon: PaymentIconId;
}

export const DEFAULT_PAYMENT_SELECTION: PaymentMethodSelection = {
  groupId: 'upi',
  groupLabel: 'UPI',
  optionId: 'gpay',
  label: 'Google Pay',
  icon: 'gpay',
};

/** Maps payment preferences saved by earlier builds onto the separate credit/debit groups. */
function normalizeGroupId(groupId: string): string {
  if (groupId === 'card') return 'creditCard';
  return groupId;
}

function normalizeOptionId(groupId: string, optionId: string): string {
  const legacy: Record<string, string> = {
    visa: 'visa_credit',
    mastercard: 'mastercard_credit',
    rupay: 'rupay_credit',
    paytm: 'paytm_upi',
    netbanking: 'hdfc',
  };
  if (groupId === 'creditCard' && legacy[optionId]) return legacy[optionId];
  if (groupId === 'upi' && optionId === 'paytm') return 'paytm_upi';
  if (groupId === 'netbanking' && optionId === 'netbanking') return 'hdfc';
  return optionId;
}

export function findSelection(groupId: string, optionId: string): PaymentMethodSelection | null {
  const normalizedGroup = normalizeGroupId(groupId);
  const group = PAYMENT_METHOD_GROUPS.find((g) => g.id === normalizedGroup);
  const option = group?.options.find((o) => o.id === normalizeOptionId(normalizedGroup, optionId));
  if (!group || !option) return null;
  return {
    groupId: group.id,
    groupLabel: group.label,
    optionId: option.id,
    label: option.label,
    icon: option.icon,
  };
}

export function loadPaymentPreference(): PaymentMethodSelection {
  try {
    const raw = localStorage.getItem(PAYMENT_PREFERENCE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { groupId?: string; optionId?: string };
      const found = findSelection(parsed.groupId || '', parsed.optionId || '');
      if (found) return found;
    }
  } catch {
    // ignore corrupt preference
  }
  return DEFAULT_PAYMENT_SELECTION;
}

export function savePaymentPreference(selection: PaymentMethodSelection): void {
  try {
    localStorage.setItem(PAYMENT_PREFERENCE_KEY, JSON.stringify({
      groupId: selection.groupId,
      optionId: selection.optionId,
    }));
  } catch {
    // ignore storage errors
  }
}
