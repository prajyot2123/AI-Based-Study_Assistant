import { randomUUID } from 'node:crypto';
import { ChatSession } from '../models/ChatSession.js';
import { Document } from '../models/Document.js';
import { UserSession } from '../models/UserSession.js';

export const getOrCreateSession = async (req, res) => {
  const { sessionId, title } = req.body;
  const userId = req.user.id;
  const effectiveSessionId = sessionId || randomUUID();

  const existing = await UserSession.findOne({ sessionId: effectiveSessionId });
  if (existing && String(existing.userId) !== userId) {
    return res.status(403).json({ success: false, message: 'Session does not belong to this user' });
  }

  const userSession = await UserSession.findOneAndUpdate(
    { sessionId: effectiveSessionId, userId },
    {
      sessionId: effectiveSessionId,
      userId,
      title: title || existing?.title || 'New chat',
      lastActiveAt: new Date(),
    },
    { upsert: true, new: true }
  );

  const chatSession = await ChatSession.findOneAndUpdate(
    { sessionId: effectiveSessionId },
    { sessionId: effectiveSessionId },
    { upsert: true, new: true }
  );

  res.json({ success: true, data: { userSession, chatSession } });
};

export const listSessions = async (req, res) => {
  const userId = req.user.id;
  const userSessions = await UserSession.find({ userId }).sort({ lastActiveAt: -1, createdAt: -1 });

  const sessionIds = userSessions.map((item) => item.sessionId);
  const chatSessions = await ChatSession.find({ sessionId: { $in: sessionIds } }).select('sessionId messages updatedAt');
  const chatBySessionId = new Map(chatSessions.map((item) => [item.sessionId, item]));

  const data = userSessions.map((item) => {
    const chat = chatBySessionId.get(item.sessionId);
    const messageCount = chat?.messages?.length || 0;
    return {
      sessionId: item.sessionId,
      title: item.title || 'New chat',
      messageCount,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      lastActiveAt: item.lastActiveAt,
    };
  });

  return res.json({ success: true, data });
};

export const deleteSession = async (req, res) => {
  const userId = req.user.id;
  const { sessionId } = req.params;

  const ownedSession = await UserSession.findOne({ sessionId, userId });
  if (!ownedSession) {
    return res.status(404).json({ success: false, message: 'Session not found' });
  }

  await Promise.all([
    UserSession.deleteOne({ sessionId, userId }),
    ChatSession.deleteOne({ sessionId }),
    Document.deleteMany({ sessionId }),
  ]);

  return res.json({ success: true, message: 'Session deleted successfully' });
};
