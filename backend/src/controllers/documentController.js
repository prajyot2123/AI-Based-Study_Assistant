import { nanoid } from 'nanoid';
import { Document } from '../models/Document.js';
import { ChatSession } from '../models/ChatSession.js';
import { UserSession } from '../models/UserSession.js';
import { ragClient } from '../services/ragClient.js';
import { parseUploadedFile } from '../services/fileParser.js';

export const uploadDocument = async (req, res) => {
  const { sessionId, text, originalName, mimeType, size } = req.body;
  const userId = req.user.id;

  if (!sessionId || !originalName) {
    return res.status(400).json({ success: false, message: 'sessionId and originalName are required' });
  }

  const userSession = await UserSession.findOne({ sessionId, userId });
  if (!userSession) {
    return res.status(404).json({ success: false, message: 'Session not found for this user' });
  }

  const parsedText = req.file ? await parseUploadedFile(req.file) : text;
  if (!parsedText) {
    return res.status(400).json({ success: false, message: 'Could not extract text from uploaded file' });
  }

  const doc = await Document.create({
    sessionId,
    filename: `${nanoid(12)}-${originalName}`,
    originalName,
    mimeType: mimeType || 'text/plain',
    size: size || (req.file?.size ?? Buffer.byteLength(parsedText, 'utf8')),
    status: 'processing',
  });

  await UserSession.findOneAndUpdate({ sessionId, userId }, { $set: { lastActiveAt: new Date() } });

  const processed = await ragClient.uploadDocument({
    documentId: String(doc._id),
    sessionId,
    text: parsedText,
    metadata: {
      originalName,
      mimeType: mimeType || 'text/plain',
      size: size || (req.file?.size ?? Buffer.byteLength(parsedText, 'utf8')),
    },
  });

  doc.status = 'ready';
  doc.ragDocumentId = processed.documentId;
  await doc.save();

  await ChatSession.findOneAndUpdate(
    { sessionId },
    { $addToSet: { documents: String(doc._id) }, $setOnInsert: { sessionId } },
    { upsert: true, new: true }
  );

  res.status(201).json({ success: true, data: doc, rag: processed });
};

export const listDocuments = async (req, res) => {
  const { sessionId } = req.query;
  const userId = req.user.id;

  const userSessions = await UserSession.find({ userId }).select('sessionId');
  const allowedSessionIds = userSessions.map((item) => item.sessionId);

  if (sessionId && !allowedSessionIds.includes(String(sessionId))) {
    return res.status(403).json({ success: false, message: 'Session does not belong to this user' });
  }

  const filter = sessionId ? { sessionId } : {};
  if (!sessionId) {
    filter.sessionId = { $in: allowedSessionIds };
  }
  const documents = await Document.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: documents });
};

export const getDocumentById = async (req, res) => {
  const userId = req.user.id;
  const document = await Document.findById(req.params.id);
  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  const userSession = await UserSession.findOne({ sessionId: document.sessionId, userId });
  if (!userSession) {
    return res.status(403).json({ success: false, message: 'Document does not belong to this user' });
  }

  res.json({ success: true, data: document });
};
