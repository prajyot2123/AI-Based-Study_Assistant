from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import faiss  # type: ignore[import-not-found]
import numpy as np

from app.core.config import settings


class VectorStore:
    def __init__(self) -> None:
        self.base_dir = Path(settings.vector_dir)
        self.base_dir.mkdir(parents=True, exist_ok=True)

    def _index_path(self, session_id: str) -> Path:
        return self.base_dir / session_id / 'index.faiss'

    def _meta_path(self, session_id: str) -> Path:
        return self.base_dir / session_id / 'metadata.json'

    def _ensure_directory(self, session_id: str) -> Path:
        target = self.base_dir / session_id
        target.mkdir(parents=True, exist_ok=True)
        return target

    def save(self, session_id: str, embeddings: np.ndarray, metadata: list[dict[str, Any]]) -> None:
        self._ensure_directory(session_id)
        dimension = embeddings.shape[1]
        index = faiss.IndexFlatIP(dimension)
        normalized = embeddings.astype('float32')
        faiss.normalize_L2(normalized)
        index.add(normalized)
        faiss.write_index(index, str(self._index_path(session_id)))
        self._meta_path(session_id).write_text(json.dumps(metadata, ensure_ascii=False), encoding='utf-8')

    def load(self, session_id: str):
        index_path = self._index_path(session_id)
        meta_path = self._meta_path(session_id)
        if not index_path.exists() or not meta_path.exists():
            return None, []
        index = faiss.read_index(str(index_path))
        metadata = json.loads(meta_path.read_text(encoding='utf-8'))
        return index, metadata

    def search(self, session_id: str, query_embedding: np.ndarray, top_k: int):
        index, metadata = self.load(session_id)
        if index is None:
            return []
        normalized = query_embedding.astype('float32')
        faiss.normalize_L2(normalized)
        scores, indexes = index.search(normalized, top_k)
        results = []
        for score, idx in zip(scores[0], indexes[0]):
            if idx < 0 or idx >= len(metadata):
                continue
            results.append({**metadata[idx], 'score': float(score)})
        return results
