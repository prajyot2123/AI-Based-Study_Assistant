import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getDocumentById, listDocuments, uploadDocument } from '../controllers/documentController.js';
import { upload } from '../middleware/upload.js';

export const documentRoutes = Router();

documentRoutes.get('/', asyncHandler(listDocuments));
documentRoutes.get('/:id', asyncHandler(getDocumentById));
documentRoutes.post('/', upload.single('file'), asyncHandler(uploadDocument));
