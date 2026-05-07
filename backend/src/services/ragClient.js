import axios from 'axios';
import { env } from '../config/env.js';

const client = axios.create({
  baseURL: env.RAG_SERVICE_URL,
  timeout: 120000,
});

export const ragClient = {
  uploadDocument: async (payload) => {
    const response = await client.post('/api/rag/documents', payload);
    return response.data;
  },
  askQuestion: async (payload) => {
    const response = await client.post('/api/rag/ask', payload);
    return response.data;
  },
  generateSummary: async (payload) => {
    const response = await client.post('/api/rag/summary', payload);
    return response.data;
  },
  generateQuiz: async (payload) => {
    const response = await client.post('/api/rag/quiz', payload);
    return response.data;
  },
};
