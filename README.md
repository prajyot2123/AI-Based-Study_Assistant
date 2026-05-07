# AI Study Assistant

A production-oriented study assistant built as a MERN application with a dedicated FastAPI RAG microservice. Users can upload study materials, ask grounded questions, generate summaries, and create quizzes from their own documents.

## Architecture

- Frontend: React, Vite, Tailwind CSS, Framer Motion
- API layer: Node.js + Express
- Database: MongoDB
- AI microservice: FastAPI with FAISS, Groq embeddings, and grounded generation

```mermaid
flowchart LR
  U[User] --> FE[React UI]
  FE --> BE[Express API]
  BE --> DB[(MongoDB)]
  BE --> RAG[FastAPI RAG Service]
  RAG --> FAISS[FAISS Index]
  RAG --> LLM[Groq API]
  RAG --> BE
  BE --> FE
```

## Features

- Upload PDF, DOCX, and TXT study documents
- Extract and chunk document text server-side
- Generate embeddings and store per-session FAISS indexes
- Ask grounded questions based only on uploaded content
- Generate short summaries, bullet points, and key concepts
- Generate MCQ quizzes with answers and explanations
- Persist session state and chat history in MongoDB
- Premium dark UI with responsive navigation and motion

## Repository Layout

- `backend/` Express API, Mongo models, request handlers, and service proxy to the RAG microservice
- `microservice/` FastAPI RAG service, FAISS vector store, embedding and generation logic
- `frontend/` React app, pages, components, hooks, and API client

## API Overview

### Backend

- `GET /health` Health check
- `GET /api/status` API status
- `POST /api/sessions` Create or refresh a session
- `GET /api/documents?sessionId=...` List uploaded documents
- `POST /api/documents` Upload and index a document
- `GET /api/chat/history?sessionId=...` Fetch chat history
- `POST /api/chat/ask` Ask a grounded question
- `POST /api/chat/summary` Generate a summary
- `POST /api/chat/quiz` Generate a quiz

### RAG Microservice

- `GET /health` Health check
- `POST /api/rag/documents` Ingest and index document text
- `POST /api/rag/ask` Retrieve context and answer a question
- `POST /api/rag/summary` Generate a study summary
- `POST /api/rag/quiz` Generate MCQ questions

## Setup

### Prerequisites

- Node.js 18+
- Python 3.11+
- MongoDB
- Groq API key

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Microservice

```bash
cd microservice
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8100
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Environment Variables

### backend/.env.example

- `MONGODB_URI`
- `JWT_SECRET`
- `GROQ_API_KEY`
- `GROQ_CHAT_MODEL`
- `GROQ_EMBEDDING_MODEL`
- `FRONTEND_URL`
- `RAG_SERVICE_URL`

### microservice/.env.example

- `GROQ_API_KEY`
- `GROQ_CHAT_MODEL`
- `GROQ_EMBEDDING_MODEL`
- `DATA_DIR`
- `VECTOR_DIR`

### frontend/.env.example

- `VITE_API_BASE_URL`

## Deployment

### Recommended Stack (your plan)

- Frontend: Netlify
- Backend API: Render Web Service
- Database: MongoDB Atlas (free tier)
- Python RAG microservice: Render Web Service

### Frontend on Netlify

- Base directory: `frontend`
- Build command: `npm run build`
- Publish directory: `dist`
- Environment variable: `VITE_API_BASE_URL=https://<your-backend-service>.onrender.com`

### Backend on Render

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  - `MONGODB_URI=<atlas-connection-string>`
  - `JWT_SECRET=<strong-secret>`
  - `FRONTEND_URL=https://<your-netlify-site>.netlify.app`
  - `RAG_SERVICE_URL=https://<your-rag-service>.onrender.com`

### Python RAG Microservice on Render

- Root directory: `microservice`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Environment variables:
  - `GROQ_API_KEY=<your-groq-key>`
  - `GROQ_CHAT_MODEL=<model-name>`
  - `DATA_DIR=/tmp`
  - `VECTOR_DIR=/tmp/vector-store`

Important: this project currently stores FAISS indexes on local disk. On free hosting, storage is typically ephemeral, so vectors can reset on restart/redeploy. For production persistence, use one of these:

- Attach persistent disk/volume (paid plan), or
- Move vectors to a managed vector DB (for example Qdrant Cloud, Pinecone, Weaviate)

## Screenshots

- Dashboard: add a screenshot here
- Upload page: add a screenshot here
- Chat page: add a screenshot here
- Summary panel: add a screenshot here
- Quiz panel: add a screenshot here

## Notes

- The RAG service uses FAISS for retrieval and keeps context grounded in uploaded documents.
- The Node API stores metadata and chat history in MongoDB and proxies AI operations to the microservice.
- If the LLM cannot find an answer in context, it is instructed to say it does not know.
