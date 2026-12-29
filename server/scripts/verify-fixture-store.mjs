/**
 * Minimal in-process store fixture used ONLY by the local verification scripts.
 * Not loaded by the application (which always uses MongoDB). No seeded accounts,
 * no demo OTPs, no simulated bookings — each verification script registers its
 * own fictional test account and cleans up when the process exits.
 */
import bcrypt from 'bcryptjs';
import { signToken, publicUser } from '../src/lib/jwt.js';
import { env } from '../src/config/env.js';
import { normalizePhone } from '../src/auth/phone.js';
import { httpError } from '../src/lib/errors.js';

export function createVerifyFixtureStore() {
  const users = [];
  const resetTokens = [];
  const orders = new Map();
  const bookings = [];
  const notifications = [];

  const find = (id) => users.find((u) => u.id === id) || null;

  const cleanUp = () => {
    for (const u of users) {
      u.passwordChangedAt = u.passwordChangedAt || null;
    }
  };

  return {
    mode: 'mongo-test-fixture',

    async getUserById(id) {
      const u = find(id);
      return u ? { id: u.id, role: u.role, email: u.email, passwordChangedAt: u.passwordChangedAt } : null;
    },

    async login({ email, phone, password }) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const hasPhone = Boolean(phone && String(phone).trim());
      const user = users.find((u) => u.email === cleanEmail && (!hasPhone || normalizePhone(u.phone) === normalizePhone(phone)));
      if (!user || !(await bcrypt.compare(String(password || ''), user.password))) {
        throw httpError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
      }
      return { token: signToken(user), user: publicUser(user) };
    },

    async register({ name, email, password, phone, city }) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const normalized = phone ? normalizePhone(phone) : '';
      if (users.some((u) => u.email === cleanEmail || (normalized && normalizePhone(u.phone) === normalized))) {
        throw httpError('An account with this email or mobile number already exists.', 409, 'CONFLICT');
      }
      const user = {
        id: `usr-${users.length + 1}`,
        name: String(name).trim(),
        email: cleanEmail,
        password: await bcrypt.hash(String(password), env.bcryptRounds),
        role: 'user',
        phone: normalized,
        phoneVerified: false,
        city: city || '',
        passwordChangedAt: null,
        createdAt: new Date().toISOString(),
      };
      users.push(user);
      return { token: signToken(user), user: publicUser(user), otpRequired: false };
    },

    async findUserByEmail(email) {
      const clean = String(email || '').trim().toLowerCase();
      const u = users.find((x) => x.email === clean);
      return u ? { id: u.id, name: u.name, email: u.email } : null;
    },

    async findUserByEmailAndPhone(email, phone) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const normalized = normalizePhone(phone);
      return users.find((u) => u.email === cleanEmail && normalizePhone(u.phone) === normalized) || null;
    },

    async markPhoneVerified(userId) {
      const user = find(userId);
      if (!user) throw httpError('Account not found.', 401);
      user.phoneVerified = true;
      return { token: signToken(user), user: publicUser(user) };
    },

    async createPasswordReset(userId, tokenHash, expiresAt) {
      resetTokens.push({ userId, tokenHash, expiresAt, usedAt: null });
      return { ok: true };
    },

    async invalidatePasswordReset(tokenHash) {
      const idx = resetTokens.findIndex((t) => t.tokenHash === tokenHash);
      if (idx >= 0) resetTokens.splice(idx, 1);
    },

    async findActivePasswordReset(tokenHash) {
      return resetTokens.find((t) => t.tokenHash === tokenHash && !t.usedAt && new Date(t.expiresAt) > new Date()) || null;
    },

    async consumePasswordReset(tokenHash, newPassword) {
      cleanUp();
      const rec = resetTokens.find((t) => t.tokenHash === tokenHash && !t.usedAt && new Date(t.expiresAt) > new Date());
      if (!rec) return null;
      const now = new Date();
      rec.usedAt = now;
      for (const t of resetTokens) if (t.userId === rec.userId && !t.usedAt) t.usedAt = now;
      const user = find(rec.userId);
      if (!user) return null;
      user.password = await bcrypt.hash(String(newPassword), env.bcryptRounds);
      user.passwordChangedAt = now;
      notifications.push({ userId: user.id, title: 'Password changed' });
      return { id: user.id, name: user.name, email: user.email };
    },

    async changePassword(userId, currentPassword, newPassword) {
      const user = find(userId);
      if (!user || !(await bcrypt.compare(String(currentPassword), user.password))) {
        throw httpError('Current password is incorrect.', 401, 'INVALID_CREDENTIALS');
      }
      user.password = await bcrypt.hash(String(newPassword), env.bcryptRounds);
      user.passwordChangedAt = new Date();
      return { token: signToken(user), user: publicUser(user) };
    },

    async me(userId) {
      const user = find(userId);
      if (!user) throw httpError('Account not found.', 401);
      return { user: publicUser(user) };
    },

    async updateProfile(userId, fields) {
      const user = find(userId);
      if (fields.phone !== undefined) {
        const normalized = fields.phone ? normalizePhone(fields.phone) : '';
        if (users.some((u) => u.id !== userId && normalizePhone(u.phone) === normalized)) {
          throw httpError('This mobile number is already registered to another account.', 409, 'PHONE_EXISTS');
        }
        user.phone = normalized;
        user.phoneVerified = false;
      }
      ['name', 'city', 'avatar'].forEach((k) => {
        if (fields[k] !== undefined) user[k] = fields[k];
      });
      return { user: publicUser(user) };
    },

    async recordPaymentOrder(order, _user) {
      orders.set(order.orderId, { ...order, status: 'created' });
      return orders.get(order.orderId);
    },

    async markPaymentVerified({ orderId, paymentId }) {
      const order = orders.get(orderId);
      if (!order) {
        const err = new Error('Order not found.');
        err.status = 404;
        throw err;
      }
      order.status = 'captured';
      order.paymentId = paymentId;
      return order;
    },

    async recordPaymentWebhook(event) {
      const order = event.orderId ? orders.get(event.orderId) : null;
      if (order) order.status = 'captured';
      return { received: true, duplicate: false, order };
    },

    async createBooking(payload, user) {
      const booking = {
        ...payload,
        id: `bk-${bookings.length + 1}`,
        reference: `TN-${String(payload.category || 'MOV').slice(0, 3).toUpperCase()}-VERIFY${bookings.length + 1}`,
        userId: user.id,
        userEmail: user.email,
        status: 'draft',
        paymentStatus: 'unpaid',
        paymentMethod: payload.paymentMethod || 'upi',
        selectedPaymentOption: payload.selectedPaymentOption,
        inventorySource: 'preview',
        confirmationType: 'unpaid_draft',
        meta: { gateway: 'None — payment gateway not connected', paymentStatus: 'unpaid' },
        createdAt: new Date().toISOString(),
      };
      bookings.push(booking);
      notifications.push({ userId: user.id, title: 'Unpaid booking draft saved' });
      return { ...booking };
    },

    async getBookings(user) {
      return bookings.filter((b) => b.userId === user.id).map((b) => ({ ...b }));
    },

    async getBookingByReference(reference, user) {
      const booking = bookings.find((b) => b.reference.toLowerCase() === String(reference).toLowerCase());
      if (!booking || (user.role !== 'admin' && booking.userId !== user.id)) {
        const err = new Error('Booking not found.');
        err.status = 404;
        throw err;
      }
      return { ...booking };
    },

    async deleteDraft(id, user) {
      const idx = bookings.findIndex((b) => (b.id === id || b.reference === id) && b.userId === user.id);
      if (idx < 0 || bookings[idx].status !== 'draft') {
        const err = new Error('Booking not found.');
        err.status = 404;
        throw err;
      }
      const [removed] = bookings.splice(idx, 1);
      return { ok: true, reference: removed.reference };
    },

    async getNotifications(user) {
      return notifications.filter((n) => n.userId === user.id).map((n, i) => ({
        id: `ntf-${i}`, title: n.title, body: n.body || '', type: 'system', to: '/dashboard', read: false, createdAt: new Date().toISOString(),
      }));
    },

    async markNotificationRead(id, user) {
      return { id, title: 'Notification', body: '', type: 'system', to: '/dashboard', read: true };
    },

    async markAllNotificationsRead() {
      return { ok: true };
    },

    async getFavourites() { return []; },
    async addFavourite(payload) { return { id: 'fav-1', ...payload }; },
    async removeFavourite() { return { ok: true }; },
  };
}
