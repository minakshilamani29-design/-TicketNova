import mongoose from 'mongoose';

const favouriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, enum: ['movie', 'flight', 'train', 'bus', 'event'], required: true },
    itemId: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    image: { type: String, default: '' },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

favouriteSchema.index({ user: 1, category: 1, itemId: 1 }, { unique: true });

export const Favourite = mongoose.model('Favourite', favouriteSchema);
