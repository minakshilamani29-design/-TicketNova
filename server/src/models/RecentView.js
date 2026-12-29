import mongoose from 'mongoose';

const recentViewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: ['movie', 'flight', 'train', 'bus', 'event'], required: true },
    itemId: { type: String, required: true },
    viewedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

recentViewSchema.index({ user: 1, viewedAt: -1 });

export const RecentView = mongoose.model('RecentView', recentViewSchema);
