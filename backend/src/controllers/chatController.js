import { ChatSession } from '../models/ChatSession.js';
import { Document } from '../models/Document.js';
import { UserSession } from '../models/UserSession.js';
import { ragClient } from '../services/ragClient.js';

export const askQuestion = async (req, res) => {
  const { sessionId, question, documentId } = req.body;
  const userId = req.user.id;

  if (!sessionId || !question) {
    return res.status(400).json({ success: false, message: 'sessionId and question are required' });
  }

  const userSession = await UserSession.findOne({ sessionId, userId });
  if (!userSession) {
    return res.status(404).json({ success: false, message: 'Session not found for this user' });
  }

  const documentFilter = { sessionId, status: 'ready' };
  if (documentId && documentId !== 'all') {
    documentFilter._id = documentId;
  }

  const documents = await Document.find(documentFilter).select('_id ragDocumentId originalName');
  if (!documents.length) {
    return res.status(400).json({ success: false, message: 'No ready documents found for the selected scope.' });
  }

  const ragDocumentIds = documents.map((document) => document.ragDocumentId).filter(Boolean);

  const result = await ragClient.askQuestion({
    sessionId,
    question,
    documentIds: ragDocumentIds,
  });

  const messageRecord = {
    role: 'user',
    content: question,
    sources: [],
  };

  const replyRecord = {
    role: 'assistant',
    content: result.answer,
    sources: result.sources || [],
  };

  await ChatSession.findOneAndUpdate(
    { sessionId },
    {
      $set: {
        title: userSession.title === 'New chat' ? question.slice(0, 60) : userSession.title,
      },
      $setOnInsert: { sessionId },
      $push: { messages: { $each: [messageRecord, replyRecord] } },
    },
    { upsert: true, new: true }
  );

  await UserSession.findOneAndUpdate(
    { sessionId, userId },
    {
      $set: {
        lastActiveAt: new Date(),
        ...(userSession.title === 'New chat' ? { title: question.slice(0, 60) } : {}),
      },
    }
  );

  res.json({ success: true, data: result });
};

export const getChatHistory = async (req, res) => {
  const { sessionId } = req.query;
  const userId = req.user.id;
  if (!sessionId) {
    return res.status(400).json({ success: false, message: 'sessionId is required' });
  }

  const userSession = await UserSession.findOne({ sessionId, userId });
  if (!userSession) {
    return res.status(404).json({ success: false, message: 'Session not found for this user' });
  }

  const chat = await ChatSession.findOne({ sessionId });
  res.json({ success: true, data: chat?.messages || [] });
};
