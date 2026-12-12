# CraveCart 2.0 — React + FastAPI + Modular RAG Platform

CraveCart 2.0 is a full-stack upgrade of the CraveCart artisan bakery, chocolatier, and café storefront, featuring a **React 18 + Vite + Tailwind CSS** frontend and a **FastAPI + SQLiteVectorStore + Modular 10-Stage RAG** backend.

## Project Structure

- `frontend/` — React 18, Vite, Tailwind CSS, React Router, Lucide React, Framer Motion, Axios.
- `backend/` — FastAPI, Pydantic, Uvicorn, modular RAG pipeline (`app/rag/`), services (`app/services/`), API routes (`app/api/`), and tests (`tests/`).
- `knowledge_base/` — Structured product catalogue (`catalog.json`), policies (`policies.md`), and FAQs (`faqs.json`).
- `scripts/ingest.py` — Standalone document ingestion script.
- `deploy/` — Nginx reverse-proxy and systemd unit examples.

## Features

- **Storefront**: Home, Menu (search, category filters, price/popularity sorting, recently viewed), Offers (`CRAVE10`, `SWEET50`), About, Contact & FAQ, Wishlist & Demo Order Tracking, Cart Drawer with coupons, and Demo Checkout (`CC-XXXXXX`).
- **CraveCart Assistant (RAG)**: Floating chatbot with welcome message, suggested questions, conversation history, typing indicator, clear chat, source attribution, and honest **Retrieval-Only Mode** when no LLM API key is configured.

## Local Setup & Execution

### 1. Backend
```powershell
cd D:\CraveCart_AI\backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe ..\scripts\ingest.py
.\.venv\Scripts\python.exe -m pytest -v
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend
```powershell
cd D:\CraveCart_AI\frontend
npm install
npm run build
npm run dev
```
Open `http://localhost:5173`.
