from pydantic_settings import BaseSettings  # type: ignore[import-not-found]


class Settings(BaseSettings):
    app_name: str = 'AI Study Assistant RAG Service'
    environment: str = 'development'
    frontend_url: str = 'http://localhost:5173'
    data_dir: str = './data'
    vector_dir: str = './vector-store'
    groq_api_key: str = ''
    groq_base_url: str = 'https://api.groq.com/openai/v1'
    groq_chat_model: str = 'llama-3.1-8b-instant'
    chunk_size: int = 900
    chunk_overlap: int = 150
    top_k: int = 5
    max_context_tokens: int = 7000

    class Config:
        env_file = '.env'


settings = Settings()
