import { ApiError } from '../lib/errors.js';

/**
 * Active payment gateway boundary.
 *
 * No payment gateway (Razorpay, PhonePe or any other) is connected at this stage.
 * This module is the single seam where a future authorized adapter will be plugged in.
 * Until then, every payment-processing call fails closed with 503 and the API reports
 * "Payment gateway integration coming soon." The UI offers a clearly labelled
 * demo checkout for interface testing only: no charges, QR codes, credential
 * collection, confirmed tickets or refunds are ever produced.
 */

export const PAYMENT_GATEWAY_NOTICE = 'Payment gateway integration coming soon.';
export const LIVE_PAYMENTS_NOTICE = 'Live payments coming soon';
export const DEMO_CHECKOUT_LABEL = 'Demo checkout (preview only)';
export const CONVENIENCE_FEE = 0;

export const paymentGatewayUnavailable = () => new ApiError(
  `${PAYMENT_GATEWAY_NOTICE} No payment gateway is connected.`,
  503,
  'PAYMENT_GATEWAY_NOT_CONNECTED',
);

/**
 * Declarative, credential-free payment method catalog shared with the checkout UI.
 * Each entry describes presentation only — no gateway keys, scripts or endpoints.
 */
export function getCheckoutMethods() {
  return [
    {
      id: 'upi',
      label: 'UPI',
      description: 'Pay from your bank account via any UPI app',
      iconGroup: 'upi',
      demoOnly: true,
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
      iconGroup: 'creditCard',
      demoOnly: true,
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
      iconGroup: 'debitCard',
      demoOnly: true,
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
      iconGroup: 'netbanking',
      demoOnly: true,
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
      iconGroup: 'wallet',
      demoOnly: true,
      options: [
        { id: 'wallet_paytm', label: 'Paytm Wallet', subtitle: 'Digital wallet', icon: 'paytm' },
        { id: 'wallet_amazonpay', label: 'Amazon Pay', subtitle: 'Digital wallet', icon: 'amazonpay' },
        { id: 'wallet_mobikwik', label: 'MobiKwik', subtitle: 'Digital wallet', icon: 'mobikwik' },
        { id: 'wallet_freecharge', label: 'Freecharge', subtitle: 'Digital wallet', icon: 'freecharge' },
      ],
    },
  ];
}

/** Pure, non-transactional quote + demo preview — used to test the checkout UI safely. */
export function buildDemoCheckoutPreview({ ticketPrice, discount = 0, convenienceFee = CONVENIENCE_FEE, selection }) {
  const safeTicketPrice = Math.max(0, Math.round(Number(ticketPrice) || 0));
  const safeDiscount = Math.min(safeTicketPrice, Math.max(0, Math.round(Number(discount) || 0)));
  const safeFee = Math.max(0, Math.round(Number(convenienceFee) || 0));
  return {
    demo: true,
    label: DEMO_CHECKOUT_LABEL,
    quote: {
      ticketPrice: safeTicketPrice,
      discount: safeDiscount,
      convenienceFee: safeFee,
      totalAmount: safeTicketPrice - safeDiscount + safeFee,
      currency: 'INR',
    },
    selection: selection || null,
    status: 'preview_only',
    paymentStatus: 'unpaid',
    confirmationType: 'unpaid_draft',
    amountCollected: 0,
    qrGenerated: false,
    collectsCredentials: false,
    notice: LIVE_PAYMENTS_NOTICE,
    detail: 'Demo checkout interface preview only. No payment was made and no ticket was confirmed.',
  };
}

export function getDemoCheckoutConfig() {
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
    methods: getCheckoutMethods(),
  };
}

export function getPaymentConfig() {
  return {
    mode: 'disabled',
    gatewayEnabled: false,
    gatewayConnected: false,
    livePaymentsEnabled: false,
    razorpayTestAvailable: false,
    razorpayKeyId: null,
    checkoutScriptUrl: null,
    currency: 'INR',
    inventoryMode: 'preview',
    previewOnly: true,
    notice: PAYMENT_GATEWAY_NOTICE,
    livePaymentsNotice: LIVE_PAYMENTS_NOTICE,
    demoCheckoutEnabled: true,
    checkoutMethods: getCheckoutMethods(),
    detail: 'Payment method selection is available, but no payment processing is active. No card numbers, CVV, UPI PINs or banking credentials are collected.',
  };
}

/**
 * Future gateway adapter contract (returned only once a gateway is explicitly authorized):
 * { id, label, mode, getConfig(), createOrder({ amount, receipt, notes }),
 *   verifyPayment({ orderId, paymentId, signature }), handleWebhook(rawBody, signature),
 *   createRefund({ paymentId, amount, reason }) }
 */
export function getPaymentGatewayAdapter() {
  throw paymentGatewayUnavailable();
}
