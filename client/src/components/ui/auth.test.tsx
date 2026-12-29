import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { BookingProvider } from '../../context/BookingContext';
import { ThemeProvider } from '../../context/ThemeContext';
import { ToastProvider } from '../../context/ToastContext';
import { API_BASE_URL } from '../../lib/api';
import { Login } from '../../pages/Login';
import { Register } from '../../pages/Register';
import { ForgotPassword } from '../../pages/ForgotPassword';
import { ResetPassword } from '../../pages/ResetPassword';

const realFetch = globalThis.fetch;
const calls: Array<{ path: string; method: string; body?: unknown }> = [];
let smsEnabled = true;
let emailEnabled = true;
let resetTokenValid = true;

const mockBackend = () => {
  globalThis.fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input).replace(API_BASE_URL.replace(/\/+$/, ''), '');
    const method = init?.method || 'GET';
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ path, method, body });

    const json = (data: unknown, status = 200) =>
      new Response(JSON.stringify({ data }), { status, headers: { 'Content-Type': 'application/json' } });
    const fail = (message: string, status = 400) =>
      new Response(JSON.stringify({ message }), { status, headers: { 'Content-Type': 'application/json' } });

    if (path === '/auth/otp/config') return json({
      loginMethod: 'email+password', otpRequired: false, otpLength: 6, otpTtlSeconds: 300,
      smsConfigured: smsEnabled, verifyConfigured: false, delivery: smsEnabled ? 'sms' : 'unavailable',
      notice: smsEnabled ? 'OTP is delivered by SMS.' : 'SMS provider is not configured.',
    });
    if (path === '/auth/recovery/config') return json({
      emailConfigured: emailEnabled,
      notice: emailEnabled ? 'Recovery links are sent by email.' : 'Authorized email service is not configured.',
    });
    if (path === '/auth/login' && method === 'POST') {
      if (body?.email === 'traveller@example.com' && body?.password === 'RealPass@123') {
        return json({ token: 'real.jwt.token', user: { id: 'usr-1', name: 'Real Traveller', email: 'traveller@example.com', role: 'user', phone: '+919876512345', phoneVerified: true, createdAt: new Date().toISOString() } });
      }
      return fail('Invalid email or password.', 401);
    }
    if (path === '/auth/register' && method === 'POST') {
      return json({
        token: 'new.jwt.token',
        user: { id: 'usr-new', name: body.name, email: body.email, role: 'user', phone: body.phone || '', phoneVerified: false, createdAt: new Date().toISOString() },
      }, 201);
    }
    if (path === '/auth/otp/request' && method === 'POST') {
      if (body?.phone === '+919999999999' || body?.email !== 'traveller@example.com') {
        return fail('No registered account matches this email and mobile number. Register first or check your details.', 401);
      }
      return json({
        sent: true, channel: 'sms', delivery: 'sms', provider: 'twilio',
        maskedPhone: 'XXXXXX2345', expiresInSeconds: 300, resendAfterSeconds: 30,
        notice: 'A 6-digit OTP was sent by SMS to your registered mobile number XXXXXX2345.',
      });
    }
    if (path === '/auth/otp/verify' && method === 'POST') {
      if (body?.otp !== '654321') return fail('Incorrect OTP. Please check the code sent to your registered mobile number.', 401);
      return json({ token: 'real.jwt.token', user: { id: 'usr-1', name: 'Real Traveller', email: 'traveller@example.com', role: 'user', phone: '+919876512345', phoneVerified: true, createdAt: new Date().toISOString() } });
    }
    if (path === '/auth/password/forgot' && method === 'POST') {
      if (!emailEnabled) return fail('Password recovery email is not configured.', 503);
      return json({ sent: true, message: 'If an account exists for that email, a password reset link has been sent.' });
    }
    if (path === '/auth/password/validate-token' && method === 'POST') {
      return json({ valid: resetTokenValid });
    }
    if (path === '/auth/password/reset' && method === 'POST') {
      return json({ reset: true, message: 'Your password has been updated. Sign in with your new password.' });
    }
    if (path === '/auth/logout') return json({ ok: true });
    if (path === '/auth/me') return fail('Authentication required.', 401);
    return fail(`Unexpected ${method} ${path}`, 404);
  }) as typeof realFetch;
};

const renderAuth = (initial = '/login') => render(
  <MemoryRouter initialEntries={[initial]}>
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <BookingProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/" element={<p>Signed-in home</p>} />
            </Routes>
          </BookingProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  </MemoryRouter>,
);

describe('Email + password real authentication', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    calls.length = 0;
    smsEnabled = true;
    emailEnabled = true;
    resetTokenValid = true;
    mockBackend();
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
    cleanup();
    vi.restoreAllMocks();
  });

  it('signs in with email and password and persists the JWT session', async () => {
    renderAuth();
    await userEvent.type(screen.getByLabelText(/^Email address$/i), 'traveller@example.com');
    await userEvent.type(screen.getByLabelText(/^Password$/i), 'RealPass@123');
    await userEvent.click(screen.getByRole('button', { name: /^Sign in$/i }));

    expect(await screen.findByText('Signed-in home')).toBeTruthy();
    expect(localStorage.getItem('ticketnova_token')).toBe('real.jwt.token');
    expect(calls).toContainEqual({ path: '/auth/login', method: 'POST', body: { email: 'traveller@example.com', password: 'RealPass@123' } });
  });

  it('shows a friendly error for invalid credentials', async () => {
    renderAuth();
    await userEvent.type(screen.getByLabelText(/^Email address$/i), 'traveller@example.com');
    await userEvent.type(screen.getByLabelText(/^Password$/i), 'WrongPass@123');
    await userEvent.click(screen.getByRole('button', { name: /^Sign in$/i }));

    expect(await screen.findByText('Invalid email or password.')).toBeTruthy();
    expect(localStorage.getItem('ticketnova_token')).toBeNull();
  });

  it('registers without a phone number and signs in immediately', async () => {
    renderAuth('/register');
    expect((screen.getByLabelText(/Mobile number/i) as HTMLInputElement).required).toBe(false);
    await userEvent.type(screen.getByLabelText(/Full name/i), 'Fictional Traveller');
    await userEvent.type(screen.getByLabelText(/^Email address$/i), 'fictional@example.com');
    await userEvent.type(screen.getByLabelText(/^Password$/i), 'RealPass@123');
    await userEvent.type(screen.getByLabelText(/Confirm password/i), 'RealPass@123');
    await userEvent.click(screen.getByRole('button', { name: /Create account/i }));

    expect(await screen.findByText('Signed-in home')).toBeTruthy();
    expect(localStorage.getItem('ticketnova_token')).toBe('new.jwt.token');
    expect(calls.some((c) => c.path === '/auth/register' && (c.body as { phone?: string })?.phone === '')).toBe(true);
  });

  it('offers optional SMS OTP sign-in only when Twilio is configured', async () => {
    renderAuth();
    expect(await screen.findByText(/Sign in with mobile OTP instead/i)).toBeTruthy();
    await userEvent.click(screen.getByText(/Sign in with mobile OTP instead/i));
    await userEvent.type(screen.getByLabelText(/Registered email address/i), 'traveller@example.com');
    await userEvent.type(screen.getByLabelText(/Registered mobile number/i), '9876512345');
    await userEvent.click(screen.getByRole('button', { name: /Send SMS OTP/i }));

    expect((await screen.findByTestId('sms-delivery-notice')).textContent).toMatch(/sent by SMS to your registered mobile/i);
    await userEvent.type(screen.getByLabelText(/6-digit OTP/i), '654321');
    await userEvent.click(screen.getByRole('button', { name: /Verify OTP & sign in/i }));
    expect(await screen.findByText('Signed-in home')).toBeTruthy();
  });

  it('hides the OTP login flow when SMS is not configured', async () => {
    smsEnabled = false;
    renderAuth();
    expect(await screen.findByText(/Mobile OTP sign-in is optional/i)).toBeTruthy();
    expect(screen.queryByText(/Sign in with mobile OTP instead/i)).toBeNull();
  });

  it('sends a recovery link when the email service is configured', async () => {
    renderAuth('/forgot-password');
    await userEvent.type(await screen.findByLabelText(/Registered email address/i), 'traveller@example.com');
    await userEvent.click(screen.getByRole('button', { name: /Send recovery link/i }));
    expect(await screen.findByText(/If an account exists for that email/i)).toBeTruthy();
    expect(calls).toContainEqual({ path: '/auth/password/forgot', method: 'POST', body: { email: 'traveller@example.com' } });
  });

  it('explains clearly when recovery email is not configured', async () => {
    emailEnabled = false;
    renderAuth('/forgot-password');
    expect(await screen.findByText(/Recovery email unavailable/i)).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Send recovery link/i })).toBeNull();
  });

  it('validates a reset token and updates the password', async () => {
    renderAuth('/reset-password?token=valid-reset-token-123456');
    await waitFor(() => expect(screen.getByLabelText(/^New password$/i)).toBeTruthy());
    await userEvent.type(screen.getByLabelText(/^New password$/i), 'NewPass@123');
    await userEvent.type(screen.getByLabelText(/Confirm new password/i), 'NewPass@123');
    await userEvent.click(screen.getByRole('button', { name: /Update password/i }));
    expect(await screen.findByText(/Welcome back/i)).toBeTruthy();
    expect(calls).toContainEqual({ path: '/auth/password/reset', method: 'POST', body: { token: 'valid-reset-token-123456', password: 'NewPass@123' } });
  });

  it('rejects an invalid reset token', async () => {
    resetTokenValid = false;
    renderAuth('/reset-password?token=expired-token-123456');
    expect(await screen.findByText(/Invalid or expired link/i)).toBeTruthy();
    expect(screen.queryByLabelText(/^New password$/i)).toBeNull();
  });
});
