import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { baseCatalog } from '../lib/shared.js';
import { User } from '../models/User.js';
import { Booking } from '../models/Booking.js';
import { Listing } from '../models/Listing.js';
import { Favourite } from '../models/Favourite.js';
import { RecentView } from '../models/RecentView.js';
import { Notification } from '../models/Notification.js';
import { SupportTicket } from '../models/SupportTicket.js';
import { PaymentOrder } from '../models/PaymentOrder.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { signToken, publicUser } from '../lib/jwt.js';
import { env } from '../config/env.js';
import { normalizePhone } from '../auth/phone.js';



const clone = (obj) => JSON.parse(JSON.stringify(obj));
const genRef = (category) =>
  `TN-${category.slice(0, 3).toUpperCase()}-${Date.now().toString(36).slice(-4).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

const CATEGORY_MAP = {
  movies: 'movie',
  flights: 'flight',
  trains: 'train',
  buses: 'bus',
  events: 'event',
  coupons: 'coupon',
};
const CATEGORY_KEY = Object.fromEntries(Object.entries(CATEGORY_MAP).map(([k, v]) => [v, k]));

const serializeBooking = (doc) => {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...obj,
    id: (obj._id || obj.id).toString(),
    userId: obj.user ? obj.user.toString() : obj.userId,
    createdAt: obj.createdAt ? new Date(obj.createdAt).toISOString() : undefined,
    updatedAt: obj.updatedAt ? new Date(obj.updatedAt).toISOString() : undefined,
    _id: undefined,
    user: undefined,
    __v: undefined,
  };
};

const couponDiscount = (coupon, subtotal) => {
  if (subtotal < coupon.minAmount) return 0;
  const raw = coupon.discountType === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  return Math.min(raw, coupon.maxDiscount ?? Infinity, subtotal);
};

const toObjectId = (value) => {
  if ( mongoose.isValidObjectId(value)) return new mongoose.Types.ObjectId(value);
  const err = new Error('Invalid identifier.');
  err.status = 400;
  throw err;
};

function httpError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function ensureSeeded() {
  // Seed the catalog only — no demo accounts or simulated bookings.
  const listingCount = await Listing.countDocuments();
  if (listingCount === 0) {
    const docs = Object.entries(CATEGORY_MAP).flatMap(([plural, category]) =>
      baseCatalog[plural].map((item) => ({ category, itemId: item.id || item.code, data: item })),
    );
    if (docs.length) await Listing.insertMany(docs);
  }
}

export async function createMongoStore() {
  await ensureSeeded();

  const requireUser = (user) => {
    if (!user) throw httpError('Authentication required.', 401);
    return user;
  };
  const requireAdmin = (user) => {
    requireUser(user);
    if (user.role !== 'admin') throw httpError('Administrator access required.', 403);
    return user;
  };

  const loadCatalog = async () => {
    const overrides = await Listing.find().lean();
    const result = clone(baseCatalog);
    const byCategory = {
      movie: result.movies,
      flight: result.flights,
      train: result.trains,
      bus: result.buses,
      event: result.events,
      coupon: result.coupons,
    };
    for (const doc of overrides) {
      const list = byCategory[doc.category];
      if (!list) continue;
      const idKey = doc.category === 'coupon' ? 'code' : 'id';
      const idx = list.findIndex((x) => (x[idKey] || x.code) === doc.itemId);
      if (doc.data?.__deleted) {
        if (idx >= 0) list.splice(idx, 1);
      } else if (idx >= 0) {
        list[idx] = { ...doc.data, [idKey]: doc.itemId };
      } else {
        list.push({ ...doc.data, [idKey]: doc.itemId });
      }
    }
    return result;
  };

  const listWithAvailability = async () => {
    const catalog = await loadCatalog();
    const confirmed = await Booking.find({ status: 'confirmed' }).select('category itemId time seats').lean();
    catalog.movies = catalog.movies.map((m) => ({
      ...m,
      showtimes: m.showtimes.map((s) => {
        const extra = confirmed
          .filter((b) => b.category === 'movie' && b.itemId === m.id && b.time === s.time)
          .flatMap((b) => b.seats || []);
        return { ...s, bookedSeats: Array.from(new Set([...(s.bookedSeats || []), ...extra])) };
      }),
    }));
    return catalog;
  };

  return {
    mode: 'mongo',

    async login({ email, phone, password }) {
      const cleanEmail = String(email).trim().toLowerCase();
      const hasPhone = Boolean(phone && String(phone).trim());
      const filter = { email: cleanEmail };
      if (hasPhone) filter.phone = normalizePhone(phone);
      const user = await User.findOne(filter).select('+password');
      if (!user || !(await bcrypt.compare(String(password), user.password))) {
        throw httpError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
      }
      return { token: signToken(user), user: publicUser(user) };
    },

    async findUserByEmail(email) {
      return User.findOne({ email: String(email).trim().toLowerCase() }).select('id name email').lean();
    },

    async findUserByEmailAndPhone(email, phone) {
      return User.findOne({
        email: String(email).trim().toLowerCase(),
        phone: normalizePhone(phone),
      });
    },

    async markPhoneVerified(userId) {
      const user = await User.findByIdAndUpdate(
        toObjectId(userId),
        { $set: { phoneVerified: true } },
        { new: true },
      );
      if (!user) throw httpError('Account not found.', 401);
      return { token: signToken(user), user: publicUser(user) };
    },

    async register({ name, email, password, phone, city }) {
      const cleanEmail = String(email).trim().toLowerCase();
      const normalizedPhone = phone ? normalizePhone(phone) : '';
      if (await User.exists({ email: cleanEmail })) {
        throw httpError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
      }
      if (normalizedPhone && await User.exists({ phone: normalizedPhone })) {
        throw httpError('This mobile number is already registered. Use another number or sign in.', 409, 'PHONE_EXISTS');
      }
      const user = await User.create({
        name: String(name).trim(),
        email: cleanEmail,
        password: await bcrypt.hash(String(password), env.bcryptRounds),
        role: 'user',
        phone: normalizedPhone,
        phoneVerified: false,
        city: city || '',
      });
      // Registration grants a real JWT session immediately; phone OTP remains optional.
      return { token: signToken(user), user: publicUser(user), otpRequired: false };
    },

    async getUserById(userId) {
      if (!mongoose.isValidObjectId(userId)) return null;
      const user = await User.findById(userId).select('role email passwordChangedAt').lean();
      return user
        ? { id: user._id.toString(), role: user.role, email: user.email, passwordChangedAt: user.passwordChangedAt }
        : null;
    },

    async createPasswordReset(userId, tokenHash, expiresAt) {
      await PasswordResetToken.create({ user: toObjectId(userId), tokenHash, expiresAt });
      return { ok: true };
    },

    async invalidatePasswordReset(tokenHash) {
      await PasswordResetToken.deleteOne({ tokenHash });
    },

    async findActivePasswordReset(tokenHash) {
      return PasswordResetToken.findOne({ tokenHash, usedAt: null, expiresAt: { $gt: new Date() } }).lean();
    },

    async consumePasswordReset(tokenHash, newPassword) {
      const now = new Date();
      const record = await PasswordResetToken.findOneAndUpdate(
        { tokenHash, usedAt: null, expiresAt: { $gt: now } },
        { $set: { usedAt: now } },
        { new: true },
      );
      if (!record) return null;
      const user = await User.findByIdAndUpdate(
        record.user,
        { $set: { password: await bcrypt.hash(String(newPassword), env.bcryptRounds), passwordChangedAt: now } },
        { new: true },
      );
      if (!user) return null;
      // Invalidate every other outstanding reset link for this account.
      await PasswordResetToken.updateMany({ user: record.user, usedAt: null }, { $set: { usedAt: now } });
      await Notification.create({
        user: user._id,
        title: 'Password changed',
        body: 'Your account password was updated via a secure recovery link. Existing sign-in sessions were signed out.',
        type: 'system',
        to: '/profile',
      });
      return { id: user.id, name: user.name, email: user.email };
    },

    async changePassword(userId, currentPassword, newPassword) {
      const user = await User.findById(toObjectId(userId)).select('+password');
      if (!user) throw httpError('Account not found.', 404);
      if (!(await bcrypt.compare(String(currentPassword), user.password))) {
        throw httpError('Current password is incorrect.', 401, 'INVALID_CREDENTIALS');
      }
      user.password = await bcrypt.hash(String(newPassword), env.bcryptRounds);
      user.passwordChangedAt = new Date();
      await user.save();
      await Notification.create({
        user: user._id,
        title: 'Password changed',
        body: 'Your account password was updated. Other sign-in sessions were signed out.',
        type: 'system',
        to: '/profile',
      });
      return { token: signToken(user), user: publicUser(user) };
    },

    async me(userId) {
      const user = await User.findById(toObjectId(userId));
      if (!user) throw httpError('Account not found.', 401);
      return { user: publicUser(user) };
    },

    async updateProfile(userId, fields) {
      const updates = Object.fromEntries(
        ['name', 'city', 'avatar'].filter((k) => fields[k] !== undefined).map((k) => [k, fields[k]]),
      );
      if (fields.phone !== undefined) {
        const normalized = fields.phone ? normalizePhone(fields.phone) : '';
        const owner = await User.findById(toObjectId(userId));
        if (!owner) throw httpError('Account not found.', 404);
        if (normalized && await User.exists({ phone: normalized, _id: { $ne: owner._id } })) {
          throw httpError('This mobile number is already registered to another account.', 409, 'PHONE_EXISTS');
        }
        updates.phone = normalized;
        updates.phoneVerified = false;
      }
      const user = await User.findByIdAndUpdate(toObjectId(userId), { $set: updates }, { new: true, runValidators: true });
      if (!user) throw httpError('Account not found.', 404);
      return { user: publicUser(user) };
    },

    getCatalog: listWithAvailability,

    async getCoupons() {
      const catalog = await loadCatalog();
      return catalog.coupons;
    },

    async validateCoupon(code, amount) {
      const catalog = await loadCatalog();
      const coupon = catalog.coupons.find((c) => c.code.toUpperCase() === String(code).trim().toUpperCase() && c.active);
      if (!coupon) throw httpError('Coupon code is invalid or expired.', 400);
      if (amount < coupon.minAmount) {
        throw httpError(`Minimum booking amount for ${coupon.code} is ₹${coupon.minAmount}.`, 400);
      }
      return { coupon, discount: couponDiscount(coupon, amount) };
    },

    async getBookings(user) {
      requireUser(user);
      const filter = user.role === 'admin' ? {} : { user: toObjectId(user.id) };
      const docs = await Booking.find(filter).sort({ createdAt: -1 }).lean();
      return docs.map(serializeBooking);
    },

    async getBookingByReference(reference, user) {
      requireUser(user);
      const doc = await Booking.findOne({ reference: String(reference).toUpperCase() }).lean();
      if (!doc || (user.role !== 'admin' && doc.user.toString() !== user.id)) {
        throw httpError('Booking not found.', 404);
      }
      return serializeBooking(doc);
    },

    async createBooking(payload, user) {
      requireUser(user);
      const subtotal = Number(payload.subtotal) || 0;
      const discount = Number(payload.discount) || 0;
      const total = Number(payload.total) || 0;
      if (Math.abs(subtotal - discount - total) > 1) {
        throw httpError('Booking total does not match subtotal minus discount.', 400);
      }
      // No payment gateway is connected. Every saved booking is an unpaid draft —
      // never a confirmed ticket and never a simulated successful payment.
      const meta = { ...(payload.meta || {}) };
      delete meta.paymentStatus;
      delete meta.gateway;
      delete meta.razorpayOrderId;
      const doc = await Booking.create({
        ...payload,
        meta: { ...meta, gateway: 'None — payment gateway not connected', paymentStatus: 'unpaid' },
        reference: genRef(payload.category),
        user: toObjectId(user.id),
        userEmail: user.email,
        status: 'draft',
        paymentStatus: 'unpaid',
        paymentMethod: String(payload.paymentMethod || 'upi').slice(0, 40),
        selectedPaymentOption: payload.selectedPaymentOption
          ? String(payload.selectedPaymentOption).slice(0, 60)
          : undefined,
        inventorySource: 'preview',
        confirmationType: 'unpaid_draft',
        createdAt: new Date(),
      });
      await Notification.create({
        user: doc.user,
        title: 'Unpaid booking draft saved',
        body: `${doc.reference} · ${doc.itemTitle}. Payment gateway integration coming soon — no charge was made and no ticket was confirmed.`,
        type: 'booking',
        to: '/my-bookings?tab=draft',
      });
      return serializeBooking(doc);
    },

    async deleteDraft(id, user) {
      requireUser(user);
      const or = [{ reference: String(id).toUpperCase() }];
      if (mongoose.isValidObjectId(id)) or.unshift({ _id: toObjectId(id) });
      const doc = await Booking.findOne({ $or: or });
      if (!doc || (user.role !== 'admin' && doc.user.toString() !== user.id)) {
        throw httpError('Booking not found.', 404);
      }
      if (doc.status !== 'draft') {
        throw httpError('Only unpaid drafts can be deleted.', 400);
      }
      await doc.deleteOne();
      return { ok: true, reference: doc.reference };
    },

    async cancelBooking(id, user) {
      requireUser(user);
      const or = [{ reference: String(id).toUpperCase() }];
      if (mongoose.isValidObjectId(id)) or.unshift({ _id: toObjectId(id) });
      const doc = await Booking.findOne({ $or: or });
      if (!doc || (user.role !== 'admin' && doc.user.toString() !== user.id)) {
        throw httpError('Booking not found.', 404);
      }
      if (doc.status === 'cancelled') throw httpError('This booking is already cancelled.', 400);
      doc.status = 'cancelled';
      await doc.save();
      await Notification.create({
        user: doc.user,
        title: 'Booking cancelled',
        body: `${doc.reference} was cancelled. Refund status is simulated in preview mode; no real money was charged.`,
        type: 'booking',
        to: '/dashboard?tab=refunds',
      });
      return serializeBooking(doc);
    },

    async getFavourites(user) {
      requireUser(user);
      const docs = await Favourite.find({ user: toObjectId(user.id) }).sort({ createdAt: -1 }).lean();
      return docs.map((d) => ({
        id: d._id.toString(),
        category: d.category,
        itemId: d.itemId,
        title: d.title,
        subtitle: d.subtitle || '',
        image: d.image || '',
        meta: d.meta || {},
        createdAt: new Date(d.createdAt).toISOString(),
      }));
    },

    async addFavourite(payload, user) {
      requireUser(user);
      const doc = await Favourite.findOneAndUpdate(
        { user: toObjectId(user.id), category: payload.category, itemId: payload.itemId },
        { $setOnInsert: { ...payload, user: toObjectId(user.id) } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ).lean();
      return {
        id: doc._id.toString(),
        category: doc.category,
        itemId: doc.itemId,
        title: doc.title,
        subtitle: doc.subtitle || '',
        image: doc.image || '',
        meta: doc.meta || {},
      };
    },

    async removeFavourite(category, itemId, user) {
      requireUser(user);
      await Favourite.deleteOne({ user: toObjectId(user.id), category, itemId });
      return { ok: true };
    },

    async getRecentlyViewed(user) {
      requireUser(user);
      const views = await RecentView.find({ user: toObjectId(user.id) }).sort({ viewedAt: -1 }).limit(12).lean();
      const catalog = await listWithAvailability();
      const byCategory = {
        movie: catalog.movies, flight: catalog.flights, train: catalog.trains,
        bus: catalog.buses, event: catalog.events,
      };
      return views.map((v) => {
        const item = (byCategory[v.category] || []).find((x) => x.id === v.itemId);
        if (!item) return null;
        return {
          category: v.category,
          itemId: v.itemId,
          viewedAt: new Date(v.viewedAt).toISOString(),
          title: item.title || (item.from && item.to ? `${item.from} → ${item.to}` : item.name || item.operator),
          subtitle: item.airline || item.venue || item.from || item.tagline || '',
          image: item.poster || item.image || '',
        };
      }).filter(Boolean);
    },

    async recordRecentlyViewed({ category, itemId }, user) {
      requireUser(user);
      const now = new Date();
      await RecentView.findOneAndUpdate(
        { user: toObjectId(user.id), category, itemId },
        { $set: { viewedAt: now } },
        { upsert: true, new: true },
      );
      return { ok: true, viewedAt: now.toISOString() };
    },

    async getNotifications(user) {
      requireUser(user);
      const docs = await Notification.find({ user: toObjectId(user.id) }).sort({ createdAt: -1 }).limit(50).lean();
      return docs.map((d) => ({
        id: d._id.toString(),
        title: d.title,
        body: d.body,
        type: d.type,
        to: d.to || '/dashboard',
        read: d.read,
        createdAt: new Date(d.createdAt).toISOString(),
      }));
    },

    async markNotificationRead(id, user) {
      requireUser(user);
      const doc = await Notification.findOneAndUpdate(
        { _id: toObjectId(id), user: toObjectId(user.id) },
        { read: true },
        { new: true },
      ).lean();
      if (!doc) throw httpError('Notification not found.', 404);
      return { id: doc._id.toString(), title: doc.title, body: doc.body, type: doc.type, to: doc.to, read: doc.read };
    },

    async markAllNotificationsRead(user) {
      requireUser(user);
      await Notification.updateMany({ user: toObjectId(user.id), read: false }, { read: true });
      return { ok: true };
    },

    async createSupportTicket(payload, user) {
      requireUser(user);
      const doc = await SupportTicket.create({ ...payload, user: toObjectId(user.id) });
      await Notification.create({
        user: doc.user,
        title: 'Support ticket received',
        body: `We received your ticket "${doc.subject}". In preview mode no real support agent is assigned.`,
        type: 'support',
        to: '/dashboard?tab=support',
      });
      return {
        id: doc._id.toString(),
        subject: doc.subject,
        category: doc.category,
        message: doc.message,
        bookingReference: doc.bookingReference || '',
        status: doc.status,
        createdAt: doc.createdAt.toISOString(),
      };
    },

    async getSupportTickets(user) {
      requireUser(user);
      const docs = await SupportTicket.find({ user: toObjectId(user.id) }).sort({ createdAt: -1 }).lean();
      return docs.map((d) => ({
        id: d._id.toString(),
        subject: d.subject,
        category: d.category,
        message: d.message,
        bookingReference: d.bookingReference || '',
        status: d.status,
        createdAt: new Date(d.createdAt).toISOString(),
      }));
    },

    async adminStats() {
      const [confirmed, drafts, allBookings, userCount, catalog] = await Promise.all([
        Booking.find({ status: 'confirmed' }).lean(),
        Booking.find({ status: 'draft' }).lean(),
        Booking.find().lean(),
        User.countDocuments(),
        loadCatalog(),
      ]);
      const revenue = confirmed.reduce((s, b) => s + (b.total || 0), 0);
      const cancelledCount = allBookings.filter((b) => b.status === 'cancelled').length;
      const months = Array.from({ length: 8 }, (_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (7 - i));
        return {
          month: d.toLocaleDateString('en-IN', { month: 'short' }),
          key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
          revenue: 0,
          bookings: 0,
        };
      });
      confirmed.forEach((b) => {
        const key = new Date(b.createdAt).toISOString().slice(0, 7);
        const slot = months.find((m) => m.key === key);
        if (slot) {
          slot.revenue += b.total || 0;
          slot.bookings += 1;
        }
      });
      // Honest counts from actual preview bookings — no synthetic multipliers.
      return {
        totalRevenue: revenue,
        totalBookings: confirmed.length,
        draftCount: drafts.length,
        unpaidDraftValue: drafts.reduce((s, b) => s + (b.total || 0), 0),
        totalUsers: userCount,
        activeListings: ['movies', 'flights', 'trains', 'buses', 'events'].reduce((s, k) => s + catalog[k].length, 0),
        cancellationRate: allBookings.length
          ? Math.round((cancelledCount / allBookings.length) * 1000) / 10
          : 0,
        monthly: months.map(({ month, revenue: r, bookings: b }) => ({ month, revenue: r, bookings: b })),
        byCategory: ['movie', 'flight', 'train', 'bus', 'event'].map((category) => {
          const items = confirmed.filter((b) => b.category === category);
          return { category, bookings: items.length, revenue: items.reduce((s, b) => s + (b.total || 0), 0) };
        }),
        recentBookings: allBookings.slice(0, 6).map(serializeBooking),
      };
    },

    async adminBookings() {
      const docs = await Booking.find().sort({ createdAt: -1 }).lean();
      return docs.map(serializeBooking);
    },

    async adminUpdateBooking(id, status) {
      // A booking can only become confirmed after a real gateway verifies payment.
      if (!['draft', 'cancelled'].includes(status)) throw httpError('Invalid status.', 400);
      const filter = mongoose.isValidObjectId(id)
        ? { $or: [{ _id: toObjectId(id) }, { reference: String(id).toUpperCase() }] }
        : { reference: String(id).toUpperCase() };
      const doc = await Booking.findOneAndUpdate(filter, { status }, { new: true });
      if (!doc) throw httpError('Booking not found.', 404);
      return serializeBooking(doc);
    },

    async adminUsers() {
      const [users, bookings] = await Promise.all([User.find().lean(), Booking.find().lean()]);
      return users.map((u) => {
        const own = bookings.filter((b) => b.user.toString() === u._id.toString());
        return {
          ...publicUser(u),
          bookingCount: own.length,
          spend: own.filter((b) => b.status === 'confirmed').reduce((s, b) => s + (b.total || 0), 0),
        };
      });
    },

    adminGetCatalog: listWithAvailability,

    async adminUpsertItem(plural, data) {
      const category = CATEGORY_MAP[plural];
      if (!category) throw httpError('Unknown catalog category.', 400);
      const id = String(data.id || `${plural.slice(0, 2)}-${Date.now().toString(36)}`);
      const item = { ...clone(data), id };
      await Listing.findOneAndUpdate(
        { category, itemId: id },
        { $set: { data: item, ...(category === 'coupon' ? { itemId: item.code || id } : {}) } },
        { upsert: true, new: true },
      );
      return item;
    },

    async adminDeleteItem(plural, id) {
      const category = CATEGORY_MAP[plural];
      if (!category) throw httpError('Unknown catalog category.', 400);
      await Listing.findOneAndUpdate(
        { category, itemId: id },
        { $set: { data: { __deleted: true } } },
        { upsert: true },
      );
      return { ok: true };
    },

    async recordPaymentOrder(order, user) {
      const doc = await PaymentOrder.create({
        ...order,
        user: toObjectId(user.id),
        userEmail: user.email,
        status: 'created',
        refundStatus: 'none',
        webhookEvents: [],
      });
      return serializePaymentOrder(doc);
    },

    async markPaymentVerified({ orderId, paymentId }, user) {
      const doc = await PaymentOrder.findOneAndUpdate(
        { orderId, user: toObjectId(user.id) },
        { $set: { paymentId, status: 'captured', verifiedAt: new Date() } },
        { new: true },
      );
      if (!doc) throw httpError('Payment order not found for this account.', 404);
      return serializePaymentOrder(doc);
    },

    async recordPaymentWebhook(event) {
      if (event.eventId && await PaymentOrder.exists({ webhookEvents: `id:${event.eventId}` })) {
        return { duplicate: true, order: null };
      }
      const filter = event.paymentId
        ? { paymentId: event.paymentId }
        : event.orderId
          ? { orderId: event.orderId }
          : null;
      if (!filter) return { duplicate: false, order: null };
      const update = { $addToSet: { webhookEvents: event.eventId ? `id:${event.eventId}` : event.event } };
      if (event.event === 'payment.captured') update.$set = { status: 'captured' };
      if (event.event === 'payment.failed') update.$set = { status: 'failed' };
      if (event.event === 'refund.processed') update.$set = { status: 'refunded', refundStatus: 'processed' };
      const doc = await PaymentOrder.findOneAndUpdate(filter, update, { new: true });
      return { duplicate: false, order: doc ? serializePaymentOrder(doc) : null };
    },

    async recordRefund({ paymentId, refundId, amount, status = 'initiated' }) {
      const update = { $set: { refundId, refundStatus: status, refundAmount: amount || 0 } };
      if (status === 'processed') update.$set.status = 'refunded';
      const doc = await PaymentOrder.findOneAndUpdate(
        { $or: [{ paymentId }, { orderId: paymentId }] },
        update,
        { new: true },
      );
      return doc ? serializePaymentOrder(doc) : null;
    },

    async getAdminPayments() {
      const docs = await PaymentOrder.find().sort({ createdAt: -1 }).lean();
      return docs.map(serializePaymentOrder);
    },
  };
}

const serializePaymentOrder = (doc) => {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  return {
    ...obj,
    id: (obj._id || obj.id)?.toString(),
    userId: obj.user ? obj.user.toString() : obj.userId,
    createdAt: obj.createdAt ? new Date(obj.createdAt).toISOString() : undefined,
    verifiedAt: obj.verifiedAt ? new Date(obj.verifiedAt).toISOString() : undefined,
    _id: undefined,
    user: undefined,
    __v: undefined,
  };
};
