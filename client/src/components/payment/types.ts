/**
 * Payment interface contracts.
 *
 * No payment gateway is connected at this stage. These types describe the
 * reusable method selection and future gateway adapter boundary so an authorized
 * integration can be added later without rewriting the checkout UI.
 */

export type PaymentStatus = 'idle' | 'disabled' | 'draft_saved';

export interface PaymentMethodSummary {
  groupId: string;
  groupLabel: string;
  optionId: string;
  label: string;
}

export interface UnpaidDraftResult {
  reference: string;
  total: number;
  method: PaymentMethodSummary;
  savedAt: string;
}
