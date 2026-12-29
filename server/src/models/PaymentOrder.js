import mongoose from 'mongoose';

/**
 * Server-authoritative record of an official Razorpay Test Mode order.
 * Preview inventory never becomes a genuine provider reservation, but payment
 * state (created / captured / failed / refunded) is persisted for admin review
 * and verified webhook reconciliation.
 */
const paymentOrderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    paymentId: { type: String, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    receipt: { type: String, default: '' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userEmail: { type: String, default: '' },
    status: {
      type: String,
      enum: ['created', 'captured', 'failed', 'refunded'],
      default: 'created',
    },
    mode: { type: String, default: 'test' },
    inventorySource: { type: String, default: 'preview' },
    refundId: { type: String, default: '' },
    refundStatus: { type: String, enum: ['none', 'initiated', 'processed', 'failed'], default: 'none' },
    refundAmount: { type: Number, default: 0 },
    webhookEvents: { type: [String], default: [] },
    verifiedAt: { type: Date },
  },
  { timestamps: true },
);

export const PaymentOrder = mongoose.model('PaymentOrder', paymentOrderSchema);
