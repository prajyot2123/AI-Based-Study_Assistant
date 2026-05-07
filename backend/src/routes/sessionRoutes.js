import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteSession, getOrCreateSession, listSessions } from '../controllers/sessionController.js';

export const sessionRoutes = Router();

sessionRoutes.get('/', asyncHandler(listSessions));
sessionRoutes.post('/', asyncHandler(getOrCreateSession));
sessionRoutes.delete('/:sessionId', asyncHandler(deleteSession));
