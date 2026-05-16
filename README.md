# Ticket Management Lite

Internal, multi-domain ticket tracking with a FastAPI backend, PostgreSQL persistence, and a React (Vite + Tailwind) admin UI. Single admin, **no authentication** (per assignment scope).

## Live deployment

> Replace the placeholders below after you deploy (for example on [Render](https://render.com) or [Railway](https://railway.app)).

| Item | URL |
|------|-----|
| **Frontend** | `https://YOUR-FRONTEND.onrender.com` |
| **Backend API** | `https://YOUR-API.onrender.com` |
| **Repository** | `https://github.com/YOUR_ORG/TicketManagement` |

Suggested layout:

1. **Web service (API)** — root `backend/`, start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, env `DATABASE_URL` from managed PostgreSQL.
2. **Static site (UI)** — root `frontend/`, build `npm run build`, publish `dist/`, env `VITE_API_URL` set to the public API URL **at build time** (Render “Environment” for static sites).

## Tech stack

| Layer | Choice |
|--------|--------|
| API | Python 3.12, FastAPI, Pydantic v2 |
| ORM / DB | SQLAlchemy 2, PostgreSQL (`psycopg2-binary`) |
| UI | React 18, Vite 5, React Router 6, Tailwind CSS 3, JavaScript |

## Features (assignment)

- **Tickets**: create, list, get by id, patch status/priority, delete  
- **Fields**: auto id, title, description, domain, priority, status, `created_at`  
- **Domains**: Engineering, DevOps, HR, IT, Finance  
- **Filters** (query params): domain, priority, status; **search** on title (bonus)  
- **Summary**: `GET /tickets/summary` — totals, per domain, per status, count of tickets with priority **High** or **Critical** (urgent bucket)  
- **UI**: dashboard (summary + filters + table), create form, detail with edit/delete, loading / empty / error states  

## Run locally

### Prerequisites

- Docker Desktop (recommended) **or** PostgreSQL 16+ locally  
- Node 20+  
- Python 3.12+  

### 1. Database + API (Docker)

From the repo root:

```bash
docker compose up --build
```

API: [http://127.0.0.1:8000](http://127.0.0.1:8000) — OpenAPI: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

### 2. Frontend (dev server with proxy)

```bash
cd frontend
npm install
npm run dev
```

UI: [http://127.0.0.1:5173](http://127.0.0.1:5173) — API calls to `/tickets` are proxied to port `8000`.

### 3. Backend without Docker

Create a database and set `DATABASE_URL`, then:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate   # Windows
pip install -r requirements.txt
copy .env.example .env   # edit DATABASE_URL if needed
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Production build (frontend)

Point the UI at your deployed API (must be set **before** `npm run build`):

```bash
cd frontend
set VITE_API_URL=https://your-api.example.com
npm run build
npm run preview
```

## API quick reference

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Liveness |
| GET | `/tickets` | List; optional `domain`, `priority`, `status`, `search` |
| POST | `/tickets` | Create (JSON body) |
| GET | `/tickets/summary` | Analytics summary |
| GET | `/tickets/{id}` | Detail |
| PATCH | `/tickets/{id}` | Update `status` and/or `priority` |
| DELETE | `/tickets/{id}` | Remove |

Validation errors return **422** with Pydantic detail; missing ticket returns **404**; empty PATCH body returns **400**.

## Assumptions & limitations

- Single implicit admin; **no auth**, RBAC, notifications, or workflow engine.  
- Status transitions are not enforced server-side (Open → In Progress → Closed is guidance in the UI).  
- CORS is configurable via `CORS_ORIGINS` (comma-separated).  
- Table creation uses `create_all` on startup (fine for demo; production would use migrations).

## AI tool usage

This project was implemented with assistance from **Cursor / AI coding tools** for scaffolding, boilerplate, and iterative refactors. The author reviewed and adjusted API shapes, validation rules, UI flows, and deployment notes so the result stays small, readable, and aligned with the assignment.

## License

MIT (or replace with your organization’s default).
