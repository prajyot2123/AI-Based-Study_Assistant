import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    sessionId: { type: String, index: true, required: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    status: { type: String, enum: ['uploaded', 'processing', 'ready', 'failed'], default: 'uploaded' },
    ragDocumentId: { type: String, index: true },
    summary: { type: Object },
    quiz: { type: Object },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

export const Document = mongoose.model('Document', documentSchema);
