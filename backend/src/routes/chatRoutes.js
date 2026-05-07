import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { askQuestion, getChatHistory } from '../controllers/chatController.js';
import { generateQuiz, generateSummary } from '../controllers/studyController.js';

export const chatRoutes = Router();

chatRoutes.get('/history', asyncHandler(getChatHistory));
chatRoutes.post('/ask', asyncHandler(askQuestion));
chatRoutes.post('/summary', asyncHandler(generateSummary));
chatRoutes.post('/quiz', asyncHandler(generateQuiz));
