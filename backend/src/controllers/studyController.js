import { Document } from '../models/Document.js';
import { UserSession } from '../models/UserSession.js';
import { ragClient } from '../services/ragClient.js';

export const generateSummary = async (req, res) => {
  const { sessionId, documentId } = req.body;
  const userId = req.user.id;
  if (!sessionId || !documentId) {
    return res.status(400).json({ success: false, message: 'sessionId and documentId are required' });
  }

  const userSession = await UserSession.findOne({ sessionId, userId });
  if (!userSession) {
    return res.status(404).json({ success: false, message: 'Session not found for this user' });
  }

  const document = await Document.findOne({ _id: documentId, sessionId });
  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  const summary = await ragClient.generateSummary({ sessionId, documentId: document.ragDocumentId });
  document.summary = summary;
  await document.save();

  res.json({ success: true, data: summary });
};

export const generateQuiz = async (req, res) => {
  const { sessionId, documentId, count } = req.body;
  const userId = req.user.id;
  if (!sessionId || !documentId) {
    return res.status(400).json({ success: false, message: 'sessionId and documentId are required' });
  }

  const userSession = await UserSession.findOne({ sessionId, userId });
  if (!userSession) {
    return res.status(404).json({ success: false, message: 'Session not found for this user' });
  }

  const document = await Document.findOne({ _id: documentId, sessionId });
  if (!document) {
    return res.status(404).json({ success: false, message: 'Document not found' });
  }

  const quiz = await ragClient.generateQuiz({ sessionId, documentId: document.ragDocumentId, count: count || 5 });
  document.quiz = quiz;
  await document.save();

  res.json({ success: true, data: quiz });
};
