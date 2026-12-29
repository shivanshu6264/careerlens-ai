# CareerLens

A candidate-first, full-stack career intelligence workspace that helps job seekers compare their qualifications with role requirements, identify skill gaps and prepare for interviews.

## Features

- **Job analysis:** extract required and preferred technical skills, soft skills, experience requirements and responsibilities.
- **Resume analysis:** upload a text-based PDF (up to 5 MiB) and extract skills, projects, education and certifications.
- **Skill matching:** normalize skill aliases, match explicit and project evidence, calculate weighted scores and identify gaps by priority.
- **Resume readiness:** deterministic checklist for technical skills, education, project evidence and measurable impact. This is not a commercial ATS score.
- **Learning plan:** role-specific practical tasks for missing skills, prioritized by required vs. preferred skills.
- **Interview preparation:** technical, project and behavioral questions with honest answer guidance.
- **Dashboard:** responsive layout, light and dark themes, sample workspace and downloadable JSON analysis reports. Resume information is held in the active session, not persisted in browser storage or a database by the application.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js, React, TypeScript, CSS, Lucide icons |
| Backend | Python, FastAPI, Pydantic, Uvicorn |
| Model integration | Google Gemini SDK, structured JSON responses |
| PDF processing | PyPDF |
| Testing | pytest, HTTPX, pytest-mock, pytest-cov |
| Containerization | Docker, Docker Compose, NGINX |
| Version control | Git, GitHub |

## Architecture

```text
Browser (localhost:3000)
           |
           v
Frontend container (NGINX :8080)
  | serves static Next.js build
  | /api/* reverse proxy
  v
Backend container (FastAPI :8000)
  |-- PDF text extraction
  |-- Skill matching and readiness checks
  |-- Gemini API (external service)
  |
  +-- localhost:8000 for Swagger and direct API testing
```

Compose creates an internal network where NGINX reaches FastAPI using the service name `backend`. A single browser origin is used for the dashboard and its API requests. The Gemini key is supplied only to the backend at runtime; it is never included in either image or the frontend bundle.

## Project structure

```text
careerlens-ai/
├── app/                         # FastAPI routes and application services
│   ├── main.py                   # Endpoints, validation, error handling
│   ├── ai_service.py             # Gemini structured responses and retries
│   ├── matching_service.py       # Normalization, evidence, score calculation
│   ├── career_service.py         # Resume readiness and interview guidance
│   ├── resume_parser.py          # PDF extraction
│   └── config.py                 # Environment configuration
├── frontend/
│   ├── app/                      # Dashboard, styles and sample fixtures
│   ├── Dockerfile                # Static build and server stages
│   ├── .dockerignore             # Frontend build context allowlist
│   ├── nginx.conf                # Static serving and backend reverse proxy
│   ├── .env.example              # Native development settings
│   ├── package.json
│   └── package-lock.json
├── scripts/
│   └── docker_smoke.py            # Running-stack smoke test
├── tests/                        # Backend unit and integration tests
├── Dockerfile                    # Backend container image
├── .dockerignore                 # Backend build context allowlist
├── compose.yaml                  # Local multi-service configuration
├── .env.example                  # Backend and Compose settings
├── requirements-runtime.txt      # Runtime dependencies
├── requirements.txt              # Runtime and test dependencies
└── README.md
```

## Quick start with Docker (recommended)

### Prerequisites

- Git
- Docker Desktop with Linux containers enabled (Windows/macOS), or Docker Engine with the Compose plugin (Linux)
- An internet connection for the first build; a Gemini API key for live job and resume analysis

Check that Docker is running:

```powershell
docker version
docker compose version
```

### 1. Clone and select the project branch

```powershell
git clone --branch upgrade/careerlens-v2 https://github.com/shivanshu6264/careerlens-ai.git
cd careerlens-ai
```

For an existing clone, fetch the updated branch and switch to it. Commit or stash unrelated local edits before switching:

```powershell
git fetch origin
git switch upgrade/careerlens-v2
git pull --ff-only origin upgrade/careerlens-v2
```

If the local branch does not yet exist, use `git switch --track origin/upgrade/careerlens-v2`.

### 2. Configure environment variables

In the repository root, create a local environment file:

```powershell
Copy-Item .env.example .env
```

On Linux/macOS: `cp .env.example .env`. Open `.env` in an editor and set your own Gemini key.

| Variable | Purpose | Default |
| --- | --- | --- |
| `GEMINI_API_KEY` | Backend credential for live model requests | Empty |
| `GEMINI_MODEL` | Model configured for the account | `gemini-3.5-flash-lite` |
| `CORS_ORIGINS` | Origins allowed for direct browser API calls | Localhost on port 3000 |
| `FRONTEND_PORT` | Host port for the dashboard | 3000 |
| `BACKEND_PORT` | Host port for direct backend access | 8000 |

Use a model available to your own Gemini account. Do not commit `.env`, credentials or private resume files. With the key left empty, the application can still start and run its sample workspace and deterministic matching/readiness endpoints; live model-dependent features require a valid key.

### 3. Build and start both containers

```powershell
docker compose config --quiet
docker compose up --build -d --wait
```

The first build downloads base images and installs dependencies. Later builds can reuse cached layers. The frontend starts after the backend health check succeeds.

| Service | Local URL |
| --- | --- |
| Dashboard | http://localhost:3000 |
| FastAPI Swagger documentation | http://127.0.0.1:8000/docs |
| Backend health check | http://127.0.0.1:8000/health |
| Proxied health check | http://127.0.0.1:3000/api/health |

Both exposed ports bind to the loopback interface, so the stack is intended for use on the local computer. No cloud account or deployment is required.

### 4. Verify, monitor and stop

```powershell
docker compose ps
docker compose logs -f
docker compose logs backend
docker compose logs frontend
```

Press Ctrl+C to stop following logs without stopping the background containers.

Run the included smoke test with Python (optional; uses only the standard library):

```powershell
python scripts/docker_smoke.py
```

The script tests frontend HTML, direct and proxied health responses, matching, readiness, job validation and multipart upload validation without credentials or real resumes. If you changed host ports, set `FRONTEND_URL` and `BACKEND_URL` to the corresponding URLs for the script.

To stop and remove the containers and the Compose network:

```powershell
docker compose down
```

To restart after editing source or dependency files:

```powershell
docker compose up --build -d --wait
```

To recreate containers after changing runtime environment variables:

```powershell
docker compose up -d --force-recreate --wait
```

### Container design

- The backend uses a Python slim image, installs runtime dependencies only, runs under a dedicated non-root user and binds Uvicorn to port 8000 within its container.
- The frontend uses a multi-stage build: Node.js installs the lockfile dependencies, type-checks the application and produces a static export. An unprivileged NGINX image serves only the resulting static output.
- Compose manages startup order, health checks, local port mappings and service discovery. The reverse proxy forwards `/api/` requests and supports multipart uploads; the backend enforces the exact 5 MiB resume limit.
- The build contexts use allowlists to exclude credentials, private resumes, virtual environments, dependency caches and Git history. Runtime images do not include development tests.
- The supplied base-image tags select maintained release lines; they are not immutable image digests. Pin digests and review image security before a production rollout.

## Run without Docker

Prerequisites: Python 3.12+, Node.js 22, npm and a Gemini API key for live features.

From the repository root in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
# Set GEMINI_API_KEY in .env before requesting live analysis.
python -m uvicorn app.main:app --reload
```

In a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Open http://localhost:3000. For Linux/macOS, use `source .venv/bin/activate` and `cp` instead of the Windows equivalents.

Native development uses `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`. The container build sets the frontend API URL to `/api` instead. The optional `NEXT_PUBLIC_REVIEW_PREVIEW=true` build setting produces a sample-only preview; normal builds leave it false. Sample mode does not contact Gemini or send a real PDF.

## REST API

| Method | Endpoint | Request |
| --- | --- | --- |
| GET | /health | Service health |
| POST | /analyze-job | JSON: job_description |
| POST | /analyze-resume | Multipart: file (PDF) |
| POST | /match-resume | JSON: job_analysis, resume_analysis |
| POST | /resume-readiness | JSON: resume_analysis |
| POST | /interview-prep | JSON: job_analysis, resume_analysis |

The analysis endpoints return an `analysis` object; pass that inner object to matching, readiness and interview endpoints. Skill recommendations are included in the matching response. When using the NGINX proxy, prefix these endpoints with `/api`.

### Scoring

If required and preferred skills both exist, the match score is 70% of required coverage plus 30% of preferred coverage. If only one category exists, it receives the full weight. With no requirements, the score is zero. Duplicate skills belong to required first. Evidence matching uses word-boundary heuristics, not proof of proficiency or a hiring decision.

Resume readiness uses four weighted checks (30/30/15/25). The score measures signals in extracted content, not document formatting or guaranteed recruitment outcomes.

## Testing

The containerization revision passed **76 backend tests (94% statement coverage)**, frontend type checking and the static production build. The container build and smoke test also passed on [GitHub Actions](https://github.com/shivanshu6264/careerlens-ai/actions/runs/52498983683).

Run the backend unit and API integration tests without real credentials:

```powershell
python -m pip install -r requirements.txt
python -m pytest tests/ -v
python -m pytest tests/ --cov=app --cov-report=term-missing
```

Model calls are mocked. The workflow integration tests exercise PDF parsing and scoring. Frontend checks:

```powershell
cd frontend
npm ci
npm run typecheck
npm run build
```

After starting the containers, the smoke test verifies that the local HTTP routes and reverse proxy are correctly connected. It does not verify live model credentials or the quality of responses.

The **Docker smoke test** workflow in GitHub Actions runs these build and HTTP checks for relevant pushes and pull requests. It uses a standard hosted Linux runner, does not require secrets, and stops the containers after testing. Review the workflow status in the repository’s Actions tab.

## Troubleshooting

| Problem | Suggested action |
| --- | --- |
| Cannot connect to the Docker daemon | Start Docker Desktop, enable Linux containers or start Docker Engine. |
| Port 3000 or 8000 already in use | Stop the conflicting process or set `FRONTEND_PORT` or `BACKEND_PORT` in `.env`, then recreate the containers. |
| First image build fails | Check network access, Docker Hub availability and disk space. Read the error and retry after fixing it. |
| Dashboard reports the service is unavailable | Run `docker compose ps`, then inspect backend logs and both health URLs. |
| Live analysis returns 503 | Check the key, allowed model, provider quota and network connection. Recreate the backend after updating `.env`. |
| PDF cannot be parsed | Use a readable, text-based PDF within the file limit; scanned-image resumes require OCR, which is not implemented. |
| Stale frontend build | Run `docker compose up --build -d --wait`. |
| Docker Compose does not recognize an option | Update Docker Desktop or the Compose plugin. |

## Security, privacy and limitations

- Only the backend receives the model credential. Environment settings are visible to users with Docker administrative access; never share credentials or output from an expanded Compose configuration.
- Uploaded resumes are processed in memory or temporary upload storage, then closed. Live resume text is sent to the configured Gemini service; use only documents you have permission to process.
- Recommendations and extracted details require manual verification. Missing skills mean they were not detected in the supplied resume, not necessarily that the candidate lacks them.
- This is a local, candidate-facing workspace. No authentication, production rate limiting, durable storage or public hosting is configured. Production deployment requires a separate security and privacy review.

## Roadmap

- [x] Backend, dashboard and REST integration
- [x] Resume matching, readiness, learning plan and interview preparation
- [x] Automated backend tests and frontend build configuration
- [x] Dockerfiles and Docker Compose configuration
- [x] Verify the built containers on a Docker-enabled runner
- [ ] Live Gemini verification with a configured credential
- [ ] Optional cloud deployment and production testing

## Author

Shivanshu Tiwari — [GitHub](https://github.com/shivanshu6264) · [LinkedIn](https://www.linkedin.com/in/shivanshu6264/)
