import mongoose from 'mongoose';

const passengerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: String,
    phone: String,
  },
  { _id: false },
);

const tierSchema = new mongoose.Schema(
  {
    name: String,
    quantity: Number,
    price: Number,
  },
  { _id: false },
);

const bookingSchema = new mongoose.Schema(
  {
    reference: { type: String, required: true, unique: true, uppercase: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    userEmail: String,
    category: { type: String, enum: ['movie', 'flight', 'train', 'bus', 'event'], required: true },
    itemId: { type: String, required: true },
    itemTitle: String,
    subtitle: String,
    image: String,
    date: String,
    time: String,
    routeOrVenue: String,
    seats: [String],
    tierBreakdown: [tierSchema],
    passengerCount: { type: Number, default: 1 },
    passengers: [passengerSchema],
    unitPrice: Number,
    subtotal: Number,
    discount: { type: Number, default: 0 },
    couponCode: String,
    total: Number,
    status: { type: String, enum: ['draft', 'confirmed', 'cancelled'], default: 'draft' },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    paymentMethod: { type: String, default: 'upi' },
    selectedPaymentOption: String,
    inventorySource: { type: String, default: 'preview' },
    confirmationType: { type: String, enum: ['unpaid_draft', 'preview', 'provider_confirmed'], default: 'unpaid_draft' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

export const Booking = mongoose.model('Booking', bookingSchema);
