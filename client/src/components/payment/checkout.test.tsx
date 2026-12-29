import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { BookingProvider } from '../../context/BookingContext';
import { ThemeProvider } from '../../context/ThemeContext';
import { ToastProvider } from '../../context/ToastContext';
import { demoEngine } from '../../lib/demoEngine';
import { reconnectToBackend, setPreviewUser, setToken } from '../../lib/api';
import type { BookingDraft, User } from '../../types';
import { Checkout } from '../../pages/Checkout';

const previewUser: User = {
  id: 'preview-user', name: 'Preview Traveller', email: 'preview-user@ticketnova.local',
  role: 'user', phone: '+919000000001', phoneVerified: true, createdAt: '2026-01-01T00:00:00.000Z',
};

const draft: BookingDraft = {
  category: 'movie',
  itemId: 'mov-interstellar',
  itemTitle: 'Interstellar: IMAX Re-release',
  subtitle: 'IMAX 3D · 07:00 PM',
  image: '',
  date: '2026-12-30',
  time: '07:00 PM',
  routeOrVenue: 'Nova IMAX, Phoenix Palladium',
  seats: ['D4', 'D5'],
  passengerCount: 1,
  unitPrice: 600,
  subtotal: 1200,
  meta: { Format: 'IMAX 3D', Theatre: 'Nova IMAX' },
};

const renderCheckout = async (fillName = true) => {
  render(
    <MemoryRouter initialEntries={['/checkout']}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BookingProvider>
              <Checkout />
            </BookingProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MemoryRouter>,
  );
  await screen.findByTestId('payment-method-selector');
  await screen.findAllByText('₹1,200');
  if (fillName) {
    await userEvent.type(screen.getByLabelText(/Full name/i), 'Maya Traveller');
  }
};

const selectGroup = async (name: RegExp) => {
  const group = screen.getAllByRole('radio', { name }).find((el) => (el.getAttribute('aria-checked') === 'false'))!;
  await userEvent.click(group);
};

/** Waits for the animated provider panel and scopes queries to it. */
const providerPanel = async (groupLabel: string, firstOption: string) => {
  let panel: HTMLElement | null = null;
  await waitFor(() => {
    panel = screen.getByText(`${groupLabel} · select provider`).closest('[role="radiogroup"]') as HTMLElement | null;
    expect(panel?.textContent).toContain(firstOption);
  });
  return panel!;
};

describe('Checkout — alternative demo payment interface with no connected gateway', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    vi.restoreAllMocks();
    Object.defineProperty(window, 'scrollTo', { value: vi.fn(), configurable: true, writable: true });
    sessionStorage.setItem('ticketnova_booking_draft', JSON.stringify(draft));
    setPreviewUser(previewUser);
    setToken('preview.test.token');
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith('/health')) {
        return new Response(JSON.stringify({
          status: 'ok', backendConnected: true, mode: 'mongo',
          gatewayConnected: false, livePaymentsEnabled: false, razorpayTestAvailable: false,
          paymentNotice: 'Payment gateway integration coming soon.',
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.endsWith('/auth/me')) {
        return new Response(JSON.stringify({ data: { user: previewUser } }), {
          status: 200, headers: { 'Content-Type': 'application/json' },
        });
      }
      if (url.includes('/payments/config') || url.includes('/payments/checkout/options')) {
        return new Response(JSON.stringify({ data: {
          mode: 'disabled', gatewayEnabled: false, gatewayConnected: false, livePaymentsEnabled: false,
          razorpayTestAvailable: false, razorpayKeyId: null, checkoutScriptUrl: null, currency: 'INR',
          inventoryMode: 'preview', previewOnly: true,
          notice: 'Payment gateway integration coming soon.',
          livePaymentsNotice: 'Live payments coming soon',
          demoCheckoutEnabled: true,
          detail: 'Payment method selection is available, but no payment processing is active.',
        } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.includes('/coupons/validate') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body || '{}'));
        const result = await demoEngine.validateCoupon(String(body.code || ''), Number(body.amount || 0));
        return new Response(JSON.stringify({ data: result }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (url.includes('/bookings') && init?.method === 'POST') {
        const body = JSON.parse(String(init.body || '{}'));
        const booking = await demoEngine.createBooking({ ...body, passengers: body.passengers || [{ name: 'Maya Traveller' }] });
        return new Response(JSON.stringify({ data: booking }), { status: 201, headers: { 'Content-Type': 'application/json' } });
      }
      // Default: fail closed so unexpected calls are visible.
      return new Response(JSON.stringify({ message: `Unexpected ${init?.method || 'GET'} ${url}` }), {
        status: 500, headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;
    await reconnectToBackend();
  });

  afterEach(() => cleanup());

  it('shows five payment groups, brand logos, price breakdown and the live-payments notice with zero credential inputs', async () => {
    await renderCheckout();
    expect(screen.getByTestId('checkout-steps')).toBeTruthy();
    expect(screen.getByTestId('payment-method-selector')).toBeTruthy();
    expect(screen.getByTestId('payment-gateway-notice')).toBeTruthy();
    expect(screen.getByTestId('checkout-price-breakdown')).toBeTruthy();
    expect(screen.getAllByText(/Live payments coming soon/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Payment gateway integration coming soon.').length).toBeGreaterThan(0);

    for (const name of [/^UPI/, /Credit Card/, /Debit Card/, /Net Banking/, /Digital Wallets/]) {
      expect(screen.getAllByRole('radio', { name }).length).toBeGreaterThan(0);
    }
    const upiPanel = await providerPanel('UPI', 'Google Pay');
    for (const label of [/Google Pay/i, /PhonePe/i, /Paytm UPI/i, /BHIM/i]) {
      expect(within(upiPanel).getAllByRole('radio', { name: label }).length).toBeGreaterThan(0);
    }
    expect(within(upiPanel).getAllByLabelText('Google Pay logo').length).toBeGreaterThan(0);
    expect(within(upiPanel).getAllByLabelText('PhonePe logo').length).toBeGreaterThan(0);

    const breakdown = screen.getByTestId('checkout-price-breakdown');
    expect(breakdown.textContent).toContain('Ticket price');
    expect(breakdown.textContent).toContain('Convenience fee');
    expect(breakdown.textContent).toContain('Total amount');
    expect(screen.getByTestId('checkout-total-amount').textContent).toBe('₹1,200');

    // No credential collection, QR generation or fake payment action.
    expect(screen.queryByLabelText(/card number/i)).toBeNull();
    expect(screen.queryByLabelText(/CVV/i)).toBeNull();
    expect(screen.queryByLabelText(/UPI PIN/i)).toBeNull();
    expect(screen.queryByLabelText(/account number/i)).toBeNull();
    expect(screen.queryByText(/Razorpay/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /pay now|test checkout|preview success/i })).toBeNull();
    expect(screen.queryByLabelText(/payment qr/i)).toBeNull();
  });

  it('supports credit card, debit card, net banking and wallet providers with their logos', async () => {
    await renderCheckout();

    await selectGroup(/Credit Card/);
    const creditPanel = await providerPanel('Credit Card', 'Visa Credit');
    for (const label of [/Visa Credit/i, /Mastercard Credit/i, /RuPay Credit/i, /Amex Credit/i]) {
      expect(within(creditPanel).getAllByRole('radio', { name: label }).length).toBeGreaterThan(0);
    }
    expect(within(creditPanel).getAllByLabelText('American Express logo').length).toBeGreaterThan(0);
    expect(JSON.parse(localStorage.getItem('ticketnova_payment_preference') || '{}')).toMatchObject({ groupId: 'creditCard' });

    await selectGroup(/Debit Card/);
    const debitPanel = await providerPanel('Debit Card', 'Visa Debit');
    expect(within(debitPanel).getAllByRole('radio', { name: /Visa Debit/i }).length).toBeGreaterThan(0);
    expect(within(debitPanel).getAllByRole('radio', { name: /RuPay Debit/i }).length).toBeGreaterThan(0);
    expect(JSON.parse(localStorage.getItem('ticketnova_payment_preference') || '{}')).toMatchObject({ groupId: 'debitCard' });

    await selectGroup(/Net Banking/);
    const bankPanel = await providerPanel('Net Banking', 'HDFC Bank');
    for (const label of [/HDFC Bank/i, /ICICI Bank/i, /State Bank of India/i, /Axis Bank/i, /Kotak Mahindra/i]) {
      expect(within(bankPanel).getAllByRole('radio', { name: label }).length).toBeGreaterThan(0);
    }
    expect(within(bankPanel).getAllByLabelText('HDFC Bank logo').length).toBeGreaterThan(0);
    await userEvent.click(within(bankPanel).getAllByRole('radio', { name: /ICICI Bank/i })[0]);

    await selectGroup(/Digital Wallets/);
    const walletPanel = await providerPanel('Digital Wallets', 'Paytm Wallet');
    expect(within(walletPanel).getAllByRole('radio', { name: /Paytm Wallet/i }).length).toBeGreaterThan(0);
    expect(within(walletPanel).getAllByLabelText('Amazon Pay logo').length).toBeGreaterThan(0);
  });

  it('updates ticket price, convenience fee and total amount after applying a coupon', async () => {
    await renderCheckout();
    await userEvent.type(screen.getByLabelText('Have a coupon?'), 'NOVA100');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await waitFor(() => expect(screen.getByTestId('checkout-total-amount').textContent).toBe('₹1,100'));
    expect(screen.getByTestId('checkout-price-breakdown').textContent).toContain('Coupon discount');
    expect(screen.getByTestId('checkout-price-breakdown').textContent).toContain('₹0');
  });

  it('blocks review until passenger names are entered', async () => {
    await renderCheckout(false);
    const reviewButton = screen.getByRole('button', { name: /Review order/i });
    expect(reviewButton.hasAttribute('disabled')).toBe(true);
    expect(screen.getAllByText(/Enter a name for every passenger/i).length).toBeGreaterThan(0);
  });

  it('shows order review and clearly labelled demo checkout, then saves only an unpaid draft', async () => {
    const before = (await demoEngine.getBookings()).length;
    await renderCheckout();
    await userEvent.click(screen.getByRole('button', { name: /Review order/i }));

    const review = await screen.findByTestId('order-review');
    expect(review.textContent).toContain('Order review');
    expect(review.textContent).toContain('Maya Traveller');
    expect(review.textContent).toContain('Google Pay');
    expect(review.textContent).toContain('Ticket price');
    expect(review.textContent).toContain('Convenience fee');
    expect(review.textContent).toContain('Total amount');
    expect(review.textContent).toContain('Live payments coming soon');

    await userEvent.click(screen.getByRole('button', { name: /Continue to Demo checkout/i }));
    const demo = await screen.findByTestId('demo-checkout');
    expect(demo.textContent).toContain('Demo checkout (preview only)');
    expect(demo.textContent).toContain('Demo · no money moved');
    expect(demo.textContent).toContain('Live payments coming soon');
    expect(demo.textContent).toContain('Not generated');
    expect(demo.textContent).toContain('No card number, CVV, UPI PIN or banking credential fields');
    expect(screen.queryByLabelText(/card number/i)).toBeNull();
    expect(screen.queryByLabelText(/UPI PIN/i)).toBeNull();
    expect(screen.queryByRole('button', { name: /pay now|preview success/i })).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: /Save unpaid draft/i }));
    const saved = await screen.findByTestId('unpaid-draft-saved', {}, { timeout: 5000 });
    expect(saved.textContent).toContain('Payment gateway integration coming soon.');
    expect(saved.textContent).toContain('Unpaid draft');
    expect(saved.textContent).toContain('Unpaid — no charge made');
    expect(screen.queryByRole('button', { name: /Print ticket/i })).toBeNull();

    const bookings = await demoEngine.getBookings();
    expect(bookings.length).toBe(before + 1);
    const created = bookings[0]; // newest first
    expect(created.status).toBe('draft');
    expect(created.paymentStatus).toBe('unpaid');
    expect(created.confirmationType).toBe('unpaid_draft');
    expect(created.selectedPaymentOption).toBe('UPI · Google Pay');
    expect(created.total).toBe(1200);
  }, 20_000);

  it('persists a wallet selection chosen on the method screen through order review into the draft', async () => {
    await renderCheckout();
    await selectGroup(/Digital Wallets/);
    await userEvent.click(screen.getByRole('button', { name: /Review order/i }));
    expect((await screen.findByTestId('order-review')).textContent).toContain('Paytm Wallet');
    await userEvent.click(screen.getByRole('button', { name: /Continue to Demo checkout/i }));
    expect((await screen.findByTestId('demo-checkout')).textContent).toContain('Paytm Wallet');
    await userEvent.click(screen.getByRole('button', { name: /Save unpaid draft/i }));
    await screen.findByTestId('unpaid-draft-saved', {}, { timeout: 5000 });
    expect((await demoEngine.getBookings())[0].selectedPaymentOption).toBe('Digital Wallets · Paytm Wallet');
  }, 20_000);
});
