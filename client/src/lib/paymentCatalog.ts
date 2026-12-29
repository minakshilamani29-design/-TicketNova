/**
 * Credential-free payment method catalog used by the demo checkout UI and
 * offline preview capability responses. Mirrors server/src/payments/gateway.js.
 * No gateway keys, scripts or endpoints live on the client.
 */
export type PaymentMethodGroupId = 'upi' | 'creditCard' | 'debitCard' | 'netbanking' | 'wallet';

export type PaymentIconId =
  | 'gpay' | 'phonepe' | 'paytm' | 'bhim'
  | 'visa' | 'mastercard' | 'rupay' | 'amex'
  | 'hdfc' | 'icici' | 'sbi' | 'axis' | 'kotak'
  | 'amazonpay' | 'mobikwik' | 'freecharge';

export interface PaymentOption {
  id: string;
  label: string;
  subtitle: string;
  icon: PaymentIconId;
}

export interface PaymentMethodGroup {
  id: PaymentMethodGroupId;
  label: string;
  description: string;
  options: PaymentOption[];
}

export const LIVE_PAYMENTS_NOTICE = 'Live payments coming soon';
export const PAYMENT_GATEWAY_NOTICE = 'Payment gateway integration coming soon.';
export const DEMO_CHECKOUT_LABEL = 'Demo checkout (preview only)';
export const PAYMENT_PREFERENCE_KEY = 'ticketnova_payment_preference';
export const CONVENIENCE_FEE = 0;

export const PAYMENT_METHOD_GROUPS: PaymentMethodGroup[] = [
  {
    id: 'upi',
    label: 'UPI',
    description: 'Pay from your bank account via any UPI app',
    options: [
      { id: 'gpay', label: 'Google Pay', subtitle: 'UPI app', icon: 'gpay' },
      { id: 'phonepe', label: 'PhonePe', subtitle: 'UPI app', icon: 'phonepe' },
      { id: 'paytm_upi', label: 'Paytm UPI', subtitle: 'UPI app', icon: 'paytm' },
      { id: 'bhim', label: 'BHIM', subtitle: 'UPI app', icon: 'bhim' },
    ],
  },
  {
    id: 'creditCard',
    label: 'Credit Card',
    description: 'Visa, Mastercard, RuPay and Amex credit cards',
    options: [
      { id: 'visa_credit', label: 'Visa Credit', subtitle: 'Credit card', icon: 'visa' },
      { id: 'mastercard_credit', label: 'Mastercard Credit', subtitle: 'Credit card', icon: 'mastercard' },
      { id: 'rupay_credit', label: 'RuPay Credit', subtitle: 'Credit card', icon: 'rupay' },
      { id: 'amex_credit', label: 'Amex Credit', subtitle: 'Credit card', icon: 'amex' },
    ],
  },
  {
    id: 'debitCard',
    label: 'Debit Card',
    description: 'Visa, Mastercard and RuPay debit cards',
    options: [
      { id: 'visa_debit', label: 'Visa Debit', subtitle: 'Debit card', icon: 'visa' },
      { id: 'mastercard_debit', label: 'Mastercard Debit', subtitle: 'Debit card', icon: 'mastercard' },
      { id: 'rupay_debit', label: 'RuPay Debit', subtitle: 'Debit card', icon: 'rupay' },
    ],
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    description: 'Direct transfer from major Indian banks',
    options: [
      { id: 'hdfc', label: 'HDFC Bank', subtitle: 'Net banking', icon: 'hdfc' },
      { id: 'icici', label: 'ICICI Bank', subtitle: 'Net banking', icon: 'icici' },
      { id: 'sbi', label: 'State Bank of India', subtitle: 'Net banking', icon: 'sbi' },
      { id: 'axis', label: 'Axis Bank', subtitle: 'Net banking', icon: 'axis' },
      { id: 'kotak', label: 'Kotak Mahindra', subtitle: 'Net banking', icon: 'kotak' },
    ],
  },
  {
    id: 'wallet',
    label: 'Digital Wallets',
    description: 'Prepaid wallets and fast checkout',
    options: [
      { id: 'wallet_paytm', label: 'Paytm Wallet', subtitle: 'Digital wallet', icon: 'paytm' },
      { id: 'wallet_amazonpay', label: 'Amazon Pay', subtitle: 'Digital wallet', icon: 'amazonpay' },
      { id: 'wallet_mobikwik', label: 'MobiKwik', subtitle: 'Digital wallet', icon: 'mobikwik' },
      { id: 'wallet_freecharge', label: 'Freecharge', subtitle: 'Digital wallet', icon: 'freecharge' },
    ],
  },
];

export function demoPaymentConfig() {
  return {
    mode: 'disabled' as const,
    gatewayEnabled: false,
    gatewayConnected: false,
    livePaymentsEnabled: false,
    razorpayTestAvailable: false,
    razorpayKeyId: null,
    checkoutScriptUrl: null,
    currency: 'INR',
    inventoryMode: 'preview' as const,
    previewOnly: true,
    notice: PAYMENT_GATEWAY_NOTICE,
    livePaymentsNotice: LIVE_PAYMENTS_NOTICE,
    demoCheckoutEnabled: true,
    checkoutMethods: PAYMENT_METHOD_GROUPS,
    detail: 'Payment method selection is available, but no payment processing is active. No card numbers, CVV, UPI PINs or banking credentials are collected.',
  };
}

export function demoCheckoutOptions() {
  return {
    enabled: true,
    label: DEMO_CHECKOUT_LABEL,
    notice: PAYMENT_GATEWAY_NOTICE,
    livePaymentsNotice: LIVE_PAYMENTS_NOTICE,
    livePaymentsEnabled: false,
    gatewayConnected: false,
    currency: 'INR',
    convenienceFee: CONVENIENCE_FEE,
    collectsCredentials: false,
    generatesPaymentQr: false,
    collectsMoney: false,
    confirmsTickets: false,
    methods: PAYMENT_METHOD_GROUPS,
  };
}
