import mongoose from 'mongoose';

const supportTicketSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    subject: { type: String, required: true },
    category: {
      type: String,
      enum: ['booking', 'payment', 'refund', 'technical', 'other'],
      default: 'other',
    },
    message: { type: String, required: true },
    bookingReference: { type: String, default: '' },
    status: { type: String, enum: ['open', 'in_review', 'resolved'], default: 'open' },
  },
  { timestamps: true },
);

export const SupportTicket = mongoose.model('SupportTicket', supportTicketSchema);
