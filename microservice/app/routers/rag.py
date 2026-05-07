from fastapi import APIRouter  # type: ignore[import-not-found]
from pydantic import BaseModel, Field  # type: ignore[import-not-found]

from app.services.rag_service import RAGService

router = APIRouter()
service = RAGService()


class DocumentPayload(BaseModel):
    documentId: str
    sessionId: str
    text: str
    metadata: dict = Field(default_factory=dict)


class AskPayload(BaseModel):
    sessionId: str
    question: str
    documentIds: list[str] = Field(default_factory=list)


class StudyPayload(BaseModel):
    sessionId: str
    documentId: str
    count: int = 5


@router.post('/documents')
async def ingest_document(payload: DocumentPayload):
    return await service.ingest_document(payload.documentId, payload.sessionId, payload.text, payload.metadata)


@router.post('/ask')
async def ask_question(payload: AskPayload):
    return await service.ask_question(payload.sessionId, payload.question, payload.documentIds)


@router.post('/summary')
async def generate_summary(payload: StudyPayload):
    return await service.generate_summary(payload.sessionId, payload.documentId)


@router.post('/quiz')
async def generate_quiz(payload: StudyPayload):
    return await service.generate_quiz(payload.sessionId, payload.documentId, payload.count)
