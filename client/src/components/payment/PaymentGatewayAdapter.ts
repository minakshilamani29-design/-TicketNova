import { createDemoCheckoutPreview, type CheckoutQuote, type DemoCheckoutPreview } from './checkoutQuote';
import { LIVE_PAYMENTS_NOTICE, PAYMENT_GATEWAY_NOTICE, type PaymentMethodSelection } from './paymentMethods';

/**
 * Reusable contract for a future authorized payment gateway adapter.
 * No adapter is registered or active in this build — see PaymentGatewayNotice.
 */
export interface PaymentGatewayConfig {
  id: string;
  label: string;
  environment: 'test' | 'live';
  currency: 'INR';
  checkoutScriptUrl?: string;
  publicKeyId?: string;
}

export interface PaymentOrderRequest {
  amount: number;
  receipt: string;
  notes?: Record<string, string>;
  method: PaymentMethodSelection;
  quote: CheckoutQuote;
}

export interface PaymentOrder {
  id: string;
  amount: number;
  currency: 'INR';
  gateway: string;
  environment: 'test' | 'live';
}

export interface PaymentVerificationPayload {
  orderId: string;
  paymentId: string;
  signature: string;
}

export interface PaymentVerificationResult {
  verified: boolean;
  orderId: string;
  paymentId: string;
  status: string;
}

export interface PaymentGatewayAdapter {
  readonly config: PaymentGatewayConfig;
  getConfig(): PaymentGatewayConfig;
  getQuote(input: { ticketPrice: number; discount?: number; convenienceFee?: number }): CheckoutQuote;
  previewDemoCheckout(input: {
    ticketPrice: number;
    discount?: number;
    convenienceFee?: number;
    selection?: PaymentMethodSelection | null;
  }): DemoCheckoutPreview;
  createOrder(request: PaymentOrderRequest): Promise<PaymentOrder>;
  verifyPayment(payload: PaymentVerificationPayload): Promise<PaymentVerificationResult>;
}

/**
 * Active adapter in this build: a non-transactional demo preview only.
 * It never calls a gateway, collects credentials, generates a QR or takes money.
 */
export const demoCheckoutAdapter: PaymentGatewayAdapter = {
  config: { id: 'demo-preview', label: 'Demo checkout (preview only)', environment: 'test', currency: 'INR' },
  getConfig() { return this.config; },
  getQuote(input) { return createDemoCheckoutPreview(input).quote; },
  previewDemoCheckout(input) { return createDemoCheckoutPreview(input); },
  async createOrder() { throw new Error(PAYMENT_GATEWAY_NOTICE); },
  async verifyPayment() { throw new Error(LIVE_PAYMENTS_NOTICE); },
};

/** Placeholder — throws until an authorized gateway is explicitly connected. */
export const pendingPaymentGateway: PaymentGatewayAdapter = {
  config: { id: 'pending', label: 'Coming soon', environment: 'test', currency: 'INR' },
  getConfig() { return this.config; },
  getQuote(input) { return createDemoCheckoutPreview(input).quote; },
  previewDemoCheckout(input) { return createDemoCheckoutPreview(input); },
  async createOrder() { throw new Error(PAYMENT_GATEWAY_NOTICE); },
  async verifyPayment() { throw new Error(PAYMENT_GATEWAY_NOTICE); },
};
