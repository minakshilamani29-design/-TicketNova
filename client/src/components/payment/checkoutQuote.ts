import { DEMO_CHECKOUT_LABEL, LIVE_PAYMENTS_NOTICE, PAYMENT_GATEWAY_NOTICE } from './paymentMethods';
import type { PaymentMethodSelection } from './paymentMethods';

export const CONVENIENCE_FEE = 0;

export interface CheckoutQuote {
  ticketPrice: number;
  discount: number;
  convenienceFee: number;
  totalAmount: number;
  currency: 'INR';
  previewOnly: true;
  notice: string;
}

export interface DemoCheckoutPreview {
  demo: true;
  label: string;
  quote: CheckoutQuote;
  selection: PaymentMethodSelection | null;
  status: 'preview_only';
  paymentStatus: 'unpaid';
  confirmationType: 'unpaid_draft';
  amountCollected: 0;
  qrGenerated: false;
  collectsCredentials: false;
  notice: string;
}

/**
 * Pure pricing calculation shared by the order review, demo checkout and
 * future gateway adapters. Convenience fee is ₹0 in preview mode.
 */
export function buildCheckoutQuote(input: {
  ticketPrice: number;
  discount?: number;
  convenienceFee?: number;
}): CheckoutQuote {
  const ticketPrice = Math.max(0, Math.round(Number(input.ticketPrice) || 0));
  const discount = Math.min(ticketPrice, Math.max(0, Math.round(Number(input.discount) || 0)));
  const convenienceFee = Math.max(0, Math.round(Number(input.convenienceFee ?? CONVENIENCE_FEE) || 0));
  return {
    ticketPrice,
    discount,
    convenienceFee,
    totalAmount: ticketPrice - discount + convenienceFee,
    currency: 'INR',
    previewOnly: true,
    notice: PAYMENT_GATEWAY_NOTICE,
  };
}

/** Non-transactional preview record used by the labelled demo checkout. */
export function createDemoCheckoutPreview(input: {
  ticketPrice: number;
  discount?: number;
  convenienceFee?: number;
  selection?: PaymentMethodSelection | null;
}): DemoCheckoutPreview {
  return {
    demo: true,
    label: DEMO_CHECKOUT_LABEL,
    quote: buildCheckoutQuote(input),
    selection: input.selection || null,
    status: 'preview_only',
    paymentStatus: 'unpaid',
    confirmationType: 'unpaid_draft',
    amountCollected: 0,
    qrGenerated: false,
    collectsCredentials: false,
    notice: LIVE_PAYMENTS_NOTICE,
  };
}
