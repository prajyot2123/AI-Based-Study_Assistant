import mongoose from 'mongoose';

const userSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: { type: String, unique: true, required: true, index: true },
    title: { type: String, default: 'New chat' },
    preferences: { type: Object, default: {} },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

userSessionSchema.index({ userId: 1, createdAt: -1 });

export const UserSession = mongoose.model('UserSession', userSessionSchema);
