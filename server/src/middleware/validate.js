import { z } from 'zod';
import { validationError } from '../lib/errors.js';

import { normalizePhone } from '../auth/phone.js';

const email = z.email().max(160).transform((v) => v.trim().toLowerCase());
const name = z.string().trim().min(2, 'Name must be at least 2 characters.').max(80);
const phoneField = z.string().trim().min(1, 'Registered mobile number is required.')
  .transform((v) => normalizePhone(v))
  .refine((v) => Boolean(v), 'Enter a valid mobile number with country code (e.g. +91 98765 12345).');
const optionalPhoneField = z.string().trim().max(24).optional().default('')
  .transform((v) => (v ? normalizePhone(v) : ''))
  .refine((v) => !v || Boolean(v), 'Enter a valid mobile number with country code (e.g. +91 98765 12345).');
const city = z.string().trim().max(60).optional().default('');
const strongPassword = z.string().min(8, 'Password must be at least 8 characters.').max(128);

export const schemas = {
  login: z.object({
    email,
    // Phone is optional for email + password login; if provided it must match the registered number.
    phone: optionalPhoneField.optional(),
    password: z.string().min(1, 'Password is required.').max(128),
  }),
  register: z.object({
    name,
    email,
    password: strongPassword,
    phone: optionalPhoneField,
    city,
  }),
  forgotPassword: z.object({ email }),
  resetToken: z.object({ token: z.string().trim().min(1, 'Reset token is required.').max(200) }),
  resetPassword: z.object({ token: z.string().trim().min(1, 'Reset token is required.').max(200), password: strongPassword }),
  changePassword: z.object({
    currentPassword: z.string().min(1, 'Current password is required.').max(128),
    newPassword: strongPassword,
  }),
  otpRequest: z.object({ email, phone: phoneField }),
  otpVerify: z.object({
    email,
    phone: phoneField,
    otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit OTP sent to your registered mobile number.'),
  }),
  profile: z.object({
    name: name.optional(),
    phone: z.string().trim().max(24).transform((v) => (v ? normalizePhone(v) : ''))
      .refine((v) => !v || Boolean(v), 'Enter a valid mobile number with country code (e.g. +91 98765 12345).')
      .optional(),
    city: z.string().trim().max(60).optional(),
    // Small base64 data URL or https image URL only — never arbitrary scripts.
    avatar: z.string().max(400_000)
      .refine((v) => /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(v) || /^https:\/\//.test(v), 'Avatar must be a PNG/JPEG/WebP image.')
      .optional(),
  }),
  refund: z.object({
    paymentId: z.string().trim().min(1).max(100),
    amount: z.number().finite().positive().optional(),
    reason: z.string().trim().min(3).max(200).optional(),
  }),
  coupon: z.object({
    code: z.string().trim().min(1).max(40),
    amount: z.number().finite().nonnegative(),
  }),
  booking: z.object({
    category: z.enum(['movie', 'flight', 'train', 'bus', 'event']),
    itemId: z.string().trim().min(1).max(120),
    itemTitle: z.string().trim().min(1).max(200),
    subtitle: z.string().trim().max(240).optional().default(''),
    image: z.string().max(1000).optional().default(''),
    date: z.string().trim().max(60).optional().default(''),
    time: z.string().trim().max(60).optional().default(''),
    routeOrVenue: z.string().trim().max(240).optional().default(''),
    seats: z.array(z.string().trim().max(16)).max(20).optional().default([]),
    tierBreakdown: z.array(z.object({
      name: z.string().max(80),
      quantity: z.number().int().min(0).max(20),
      price: z.number().finite().nonnegative(),
    })).max(10).optional(),
    passengerCount: z.number().int().min(1).max(20),
    passengers: z.array(z.object({
      name: z.string().trim().min(1).max(100),
      // Optional contact fields arrive as '' from the checkout form; normalize blanks to undefined.
      email: z.union([z.literal(''), z.email().max(160)]).optional().transform((v) => v || undefined),
      phone: z.string().trim().max(24).optional().transform((v) => v || undefined),
      age: z.string().max(4).optional(),
      gender: z.string().max(20).optional(),
    })).min(1).max(20),
    unitPrice: z.number().finite().nonnegative(),
    subtotal: z.number().finite().nonnegative(),
    discount: z.number().finite().nonnegative().optional().default(0),
    couponCode: z.string().trim().max(40).optional(),
    total: z.number().finite().nonnegative(),
    paymentMethod: z.string().trim().min(1).max(40).optional().default('upi'),
    selectedPaymentOption: z.string().trim().max(60).optional(),
    meta: z.record(z.string(), z.string()).optional().default({}),
  }),
  support: z.object({
    subject: z.string().trim().min(3, 'Subject is too short.').max(140),
    category: z.enum(['booking', 'payment', 'refund', 'technical', 'other']).default('other'),
    message: z.string().trim().min(10, 'Please describe your issue in at least 10 characters.').max(3000),
    bookingReference: z.string().trim().max(40).optional(),
  }),
  favourite: z.object({
    category: z.enum(['movie', 'flight', 'train', 'bus', 'event']),
    itemId: z.string().trim().min(1).max(120),
    title: z.string().trim().min(1).max(200),
    subtitle: z.string().trim().max(240).optional().default(''),
    image: z.string().max(1000).optional().default(''),
    meta: z.record(z.string(), z.string()).optional().default({}),
  }),
  assistant: z.object({
    query: z.string().trim().min(2, 'Ask a question to get started.').max(500),
  }),
  adminBookingStatus: z.object({
    status: z.enum(['draft', 'cancelled']),
  }),
  adminCatalogItem: z.record(z.string(), z.unknown())
    .refine((v) => Object.keys(v).length > 0, 'Catalog item cannot be empty.'),
};

/**
 * Validate request parts with Zod and return a consistent 400 payload.
 */
export function validate(schema, part = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      }));
      return next(validationError(details[0]?.message || 'Invalid request.', details));
    }
    // Use parsed/coerced values (trimmed emails, defaults) downstream.
    req[part] = result.data;
    return next();
  };
}
