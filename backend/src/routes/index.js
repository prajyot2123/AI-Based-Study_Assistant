import { Router } from 'express';
import { documentRoutes } from './documentRoutes.js';
import { chatRoutes } from './chatRoutes.js';
import { sessionRoutes } from './sessionRoutes.js';
import { authRoutes } from './authRoutes.js';
import { requireAuth } from '../middleware/auth.js';

export const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/documents', requireAuth, documentRoutes);
routes.use('/chat', requireAuth, chatRoutes);
routes.use('/sessions', requireAuth, sessionRoutes);
routes.get('/status', (_, res) => {
  res.json({ status: 'ok', service: 'api' });
});
