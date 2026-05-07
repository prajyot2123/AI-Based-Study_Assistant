from __future__ import annotations

import asyncio
from openai import AsyncOpenAI  # type: ignore[import-not-found]
from sentence_transformers import SentenceTransformer

from app.core.config import settings


class LLMService:
    def __init__(self) -> None:
        self.client: AsyncOpenAI | None = None
        self.embedding_model: SentenceTransformer | None = None

    def _get_client(self) -> AsyncOpenAI:
        if self.client is not None:
            return self.client

        if not settings.groq_api_key:
            raise RuntimeError('GROQ_API_KEY is not set. Add it to microservice/.env before calling AI endpoints.')

        self.client = AsyncOpenAI(
            api_key=settings.groq_api_key,
            base_url=settings.groq_base_url or None,
        )
        return self.client

    def _get_embedding_model(self) -> SentenceTransformer:
        if self.embedding_model is None:
            self.embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
        return self.embedding_model

    async def embed(self, texts: list[str]) -> list[list[float]]:
        # Use local sentence-transformers for embeddings (Groq doesn't provide embeddings API)
        model = self._get_embedding_model()
        loop = asyncio.get_event_loop()
        embeddings = await loop.run_in_executor(None, model.encode, texts)
        return embeddings.tolist()

    async def generate(self, system_prompt: str, user_prompt: str) -> str:
        client = self._get_client()
        response = await client.chat.completions.create(
            model=settings.groq_chat_model,
            messages=[
                {'role': 'system', 'content': system_prompt},
                {'role': 'user', 'content': user_prompt},
            ],
            temperature=0.2,
        )
        return response.choices[0].message.content or ''
