import mongoose from 'mongoose';

const listingSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ['movie', 'flight', 'train', 'bus', 'event', 'coupon'],
      required: true,
    },
    itemId: { type: String, required: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

listingSchema.index({ category: 1, itemId: 1 }, { unique: true });

export const Listing = mongoose.model('Listing', listingSchema);
