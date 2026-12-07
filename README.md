# CODEARENA

**Learn. Visualize. Practice. Master.**

CODEARENA is an interactive programming-learning platform built for students and beginner programmers. It combines structured multi-language learning paths, step-by-step algorithm and data structure visualizations, a verified practice question arena, deterministic daily challenges, gamified rank progression, real-data analytics, and optional local AI Mentor & sandboxed Docker code execution.

---

## Core Modules

1. **Overview Dashboard**: Real-time XP, rank tier, active streak, completed lessons, practice accuracy, weekly XP chart, continue learning, daily challenge summary, and recent activity log.
2. **Learning Paths**: Structured roadmaps for **Java**, **Python**, **C**, **C++**, and **JavaScript** with beginner-complete interactive lessons, syntax-highlighted examples, expected outputs, common mistakes, knowledge checks, and optional sandboxed code prompts.
3. **Visual Lab**: Interactive step-by-step visualization workbench:
   - **Sorting**: Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort (custom/random arrays, Play/Pause/Prev/Next/Reset, speed control, synchronized pseudocode, comparisons & swaps counters).
   - **Searching**: Linear Search, Binary Search (with `L`/`M`/`H` range pointers and comparisons).
   - **Data Structures**: Array, Stack, Queue, Singly Linked List, Binary Search Tree (insert, search, inorder/preorder/postorder), and Graph (add vertices/edges, step-by-step BFS & DFS).
4. **Practice Arena**: 36 technically verified questions across 12 categories and 6 question types (`Multiple Choice`, `Predict Output`, `Find the Error`, `Arrange Code`, `Algorithm Trace`, `Complexity Analysis`), with category/difficulty filters, retry incorrect mode, and explanations after submission.
5. **Daily Challenge**: One deterministic daily challenge per local calendar day with duplicate-XP protection.
6. **Achievements & Ranking**: 6 progressive ranks (`Novice` to `Grandmaster`) and 10 unlockable badges with zero duplicate reward grants.
7. **Analytics**: Recharts visualizations driven strictly by local user progress (weekly/monthly XP, language completion, difficulty distribution, topic strengths/weaknesses, 28-day streak grid).
8. **AI Mentor**: Optional chat tutor connecting through FastAPI to a local **Ollama** model (`OLLAMA_ENABLED=false` by default).
9. **Settings & Portability**: Light/dark themes, font scaling, reduced-motion preference, JSON export/import backup with schema validation, and destructive action confirmations.

---

## Architecture & Persistence

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts.
- **Persistence**: 100% browser `LocalStorage` (`codearnea_progress_v1`, schema version `1`) with JSON export/import. **No database is used.**
- **Backend**: Python 3.12+, FastAPI, Pydantic (stateless REST API for optional AI Mentor & optional Docker code execution).
- **Offline/Backend-Unavailable Mode**: Learning Paths, Visual Lab, Practice Arena, Daily Challenge, Achievements, Analytics, and Settings all work fully even when the backend is stopped.

---

## Local Development Setup

### Prerequisites
- Node.js 20+ and npm
- Python 3.11+
- (Optional) Docker Engine — only if enabling isolated code execution
- (Optional) Ollama — only if enabling local AI Mentor

### 1. Frontend

```bash
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`. Vite proxies `/api/*` requests to `http://127.0.0.1:8000` in development.

### 2. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env   # or: cp .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend API docs are available at `http://127.0.0.1:8000/docs`.

---

## Production Build & Testing

### Frontend Checks & Build

```bash
npm run lint
npm test
npm run build
```

Production static assets are emitted to `dist/`.

### Backend Tests

```bash
cd backend
pytest
```

---

## API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/execution/status` | Reports whether `CODE_EXECUTION_ENABLED` and Docker are active, plus sandbox resource limits |
| `POST` | `/api/execute` | Runs submitted code (`python`, `java`, `c`, `cpp`, `javascript`) inside an isolated Docker container when enabled |
| `GET` | `/api/mentor/status` | Reports whether local Ollama integration is enabled and reachable |
| `POST` | `/api/mentor/chat` | Proxies learner prompt and short conversation history to local Ollama |

---

## Security & Deployment Notes

### Security Limitations
- **Code Execution Disabled by Default**: `CODE_EXECUTION_ENABLED` defaults to `false`. There is **no fallback** to unrestricted host `subprocess` execution.
- When enabled with Docker, containers run with `--network none`, non-root user (`65534:65534`), `--read-only` root filesystem, bounded memory/CPU/PIDs, `--cap-drop ALL`, `--security-opt no-new-privileges:true`, strict execution timeouts, and output byte truncation.
- **No Private URL Leakage**: `OLLAMA_BASE_URL` is kept strictly server-side and never sent to the browser.
- **Public Deployment Warning**: Do not deploy Docker-in-Docker code execution on free static hosts (Vercel/Netlify/GitHub Pages). Deploy the `dist/` folder as a static frontend, and host `backend/` separately on a VM or container platform that explicitly isolates untrusted workloads if you choose to enable code execution.
