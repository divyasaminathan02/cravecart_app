# CraveCart AI — Full-Stack React & RAG Food Ordering Platform

CraveCart is a demonstration artisan bakery, chocolatier, and café ordering platform built with **React 18 + Vite + Tailwind CSS** on the frontend and **FastAPI + SQLiteVectorStore + TF-IDF/LSA Semantic Embeddings** on the backend.

## Architecture

- **Frontend (`frontend/`)**:
  - React 18, Vite, Tailwind CSS, React Router, Lucide React, Framer Motion.
  - Preserves the original 15-item INR catalogue, 5 food categories (`Pastries`, `Chocolates`, `Cakes`, `Snacks`, `Beverages`), `localStorage` cart persistence (`cravecart_items_v1`), delivery calculations (`₹49` standard, free at `₹499+`), demo checkout validation, and `CC-XXXXXX` order confirmation.
  - Multi-page SPA: Home (`/`), Menu (`/menu` with search, category filter, sorting, flashcards, and product detail modal), About (`/about`), Contact & FAQ (`/contact`), and CraveCart AI (`/ai-chat` + floating assistant panel).
- **Backend (`backend/`)**:
  - FastAPI + Uvicorn + Pydantic.
  - **7-Stage RAG Pipeline**:
    1. **Knowledge Collection** (`backend/rag/knowledge_base.json`): 24 structured documents covering all 15 products, ingredients, 5 categories, delivery policy, demo checkout, About CraveCart, and FAQs.
    2. **Document Processing** (`backend/rag/processor.py`): Text cleaning, overlapping chunking, metadata assignment, and stable chunk IDs.
    3. **Embedding Generation** (`backend/rag/embeddings.py`): L2-normalized TF-IDF + TruncatedSVD (LSA) semantic embeddings cached to `backend/data/embedding_model.pkl`.
    4. **Vector Storage** (`backend/rag/vector_store.py`): Persistent SQLite vector store (`backend/data/vectors.sqlite`) with cosine similarity search and metadata filtering.
    5. **Retrieval** (`backend/rag/retriever.py`): Query embedding, top-k similarity search, relevance thresholding (`>= 0.22`), and context assembly.
    6. **Generation** (`backend/rag/llm.py`): Server-side `LLMProvider` abstraction (`gemini`, `openai_compatible`, or `none`) reading secrets exclusively from `.env`.
    7. **Grounded Responses** (`backend/rag/pipeline.py`): Source attribution and honest fallbacks when the knowledge base lacks an answer or when generation is unconfigured.

## Local Setup & Execution

### 1. Environment Variables
Copy `.env.example` to `.env` at the project root:
```bash
cp .env.example .env
```
By default, `LLM_PROVIDER=none` so the retrieval pipeline runs without any API key and reports `generationConfigured: false` honestly. To enable hosted generation, set `LLM_PROVIDER=gemini` and provide `GEMINI_API_KEY` in `.env`.

### 2. Backend (FastAPI + RAG)
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
Run backend tests:
```powershell
cd backend
.\.venv\Scripts\pytest.exe -v
```

### 3. Frontend (React + Vite)
```powershell
cd frontend
npm run dev
```
Build for production:
```powershell
cd frontend
npm run build
```

## AWS EC2 (`t3.micro`, 1 GB RAM) Deployment Notes

- **Static React Build**: Output in `frontend/dist/` is served directly by Nginx (`deploy/nginx.conf.example`).
- **FastAPI + Lightweight Vector Store**: Designed specifically to avoid PyTorch/Sentence-Transformers/ChromaDB memory bloat (~60–75 MB RAM vs. 600+ MB), making it feasible alongside Nginx on a 1 GB `t3.micro` when paired with a hosted free-tier LLM API (e.g., Google Gemini API). Running a local LLM on `t3.micro` (1 GB RAM) is not feasible.
- **Systemd Service**: See `deploy/cravecart-api.service` for running Uvicorn behind Nginx on `127.0.0.1:8000`.
