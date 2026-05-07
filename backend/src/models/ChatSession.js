import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
    content: { type: String, required: true },
    sources: { type: [Object], default: [] },
  },
  { _id: false, timestamps: false }
);

const chatSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, unique: true, required: true, index: true },
    documents: { type: [String], default: [] },
    messages: { type: [messageSchema], default: [] },
    title: { type: String, default: 'Study session' },
  },
  { timestamps: true }
);

export const ChatSession = mongoose.model('ChatSession', chatSessionSchema);
