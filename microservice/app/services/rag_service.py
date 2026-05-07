from __future__ import annotations

from pathlib import Path
from typing import Any

import numpy as np

from app.core.config import settings
from app.services.llm_service import LLMService
from app.services.vector_store import VectorStore
from app.utils.text_processing import chunk_text


class RAGService:
    def __init__(self) -> None:
        self.llm = LLMService()
        self.store = VectorStore()
        self.data_dir = Path(settings.data_dir)
        self.data_dir.mkdir(parents=True, exist_ok=True)

    def _system_prompt(self) -> str:
        return (
            'You are a precise study assistant. Answer only from the supplied context. '
            'If the answer cannot be found in the context, say you do not know. '
            'Be concise, structured, and avoid speculation.'
        )

    async def ingest_document(self, document_id: str, session_id: str, text: str, metadata: dict[str, Any]):
        chunks = chunk_text(text, settings.chunk_size, settings.chunk_overlap)
        if not chunks:
            return {'documentId': document_id, 'chunkCount': 0, 'status': 'empty'}

        embeddings = await self.llm.embed(chunks)
        embeddings_array = np.array(embeddings, dtype='float32')
        payload = [
            {'documentId': document_id, 'sessionId': session_id, 'chunkIndex': index, 'text': chunk, 'metadata': metadata}
            for index, chunk in enumerate(chunks)
        ]
        self.store.save(session_id, embeddings_array, payload)
        return {'documentId': document_id, 'chunkCount': len(chunks), 'status': 'indexed'}

    async def ask_question(self, session_id: str, question: str, document_ids: list[str]):
        query_embedding = await self.llm.embed([question])
        results = self.store.search(session_id, np.array(query_embedding, dtype='float32'), settings.top_k)
        filtered_results = [item for item in results if not document_ids or item.get('documentId') in document_ids]
        context = '\n\n'.join([f"Source {i + 1}: {item['text']}" for i, item in enumerate(filtered_results)])
        user_prompt = f'Context:\n{context or "No relevant context found."}\n\nQuestion: {question}\n\nAnswer using only the context.'
        answer = await self.llm.generate(self._system_prompt(), user_prompt)
        return {
            'answer': answer,
            'sources': [
                {
                    'documentId': item['documentId'],
                    'chunkIndex': item['chunkIndex'],
                    'score': item['score'],
                    'text': item['text'],
                }
                for item in filtered_results
            ],
        }

    async def generate_summary(self, session_id: str, document_id: str):
        index, metadata = self.store.load(session_id)
        if index is None:
            return {'summary': 'No indexed document found.', 'bullets': [], 'keyConcepts': []}

        document_chunks = [item['text'] for item in metadata if item['documentId'] == document_id]
        context = '\n'.join(document_chunks[:12])
        prompt = (
            'Create a study summary from this context. Return JSON-like sections with shortSummary, bullets, and keyConcepts. '\
            f'Context:\n{context}'
        )
        summary = await self.llm.generate(self._system_prompt(), prompt)
        return {'summary': summary, 'bullets': document_chunks[:5], 'keyConcepts': document_chunks[:5]}

    async def generate_quiz(self, session_id: str, document_id: str, count: int):
        index, metadata = self.store.load(session_id)
        if index is None:
            return {'questions': []}

        document_chunks = [item['text'] for item in metadata if item['documentId'] == document_id]
        context = '\n'.join(document_chunks[:15])
        prompt = (
            f'Generate {count} multiple-choice questions from the context. Return a JSON array with question, options, answer, explanation. '\
            f'Context:\n{context}'
        )
        quiz = await self.llm.generate(self._system_prompt(), prompt)
        return {'questions': quiz}
