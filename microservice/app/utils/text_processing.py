from __future__ import annotations

import re
from typing import List


def chunk_text(text: str, chunk_size: int, chunk_overlap: int) -> List[str]:
    normalized = re.sub(r'\s+', ' ', text).strip()
    if not normalized:
      return []

    chunks = []
    start = 0
    while start < len(normalized):
        end = min(len(normalized), start + chunk_size)
        chunks.append(normalized[start:end].strip())
        if end == len(normalized):
            break
        start = max(end - chunk_overlap, start + 1)
    return [chunk for chunk in chunks if chunk]
