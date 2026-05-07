import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.string().default('development'),
  PORT: z.coerce.number().default(8001),
  MONGODB_URI: z.string().default('mongodb://localhost:27017/ai_study_assistant'),
  JWT_SECRET: z.string().default('replace_me'),
  GROQ_API_KEY: z.string().optional(),
  GROQ_BASE_URL: z.string().default('https://api.groq.com/openai/v1'),
  GROQ_CHAT_MODEL: z.string().default('llama-3.1-8b-instant'),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  RAG_SERVICE_URL: z.string().default('http://localhost:8100'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
  RATE_LIMIT_MAX: z.coerce.number().default(60),
});

export const env = envSchema.parse(process.env);
