# CareerLens AI

A candidate-first, full-stack career intelligence workspace — FastAPI, Google Gemini, Next.js, React, TypeScript and PyPDF.

## What you can do

- **Job analysis:** extract required, preferred and soft skills, experience requirements and responsibilities.
- **Resume analysis:** upload a text-based PDF (max 5 MB) and extract skills, projects, education and certifications.
- **Skill matching:** normalized exact and evidence-based matches, gaps by priority and weighted scores.
- **Resume readiness:** transparent, deterministic checklist of extracted skills, project evidence, education and measurable impact. Not a commercial ATS score.
- **Learning plan:** AI-generated practical tasks for missing skills, prioritized by required vs preferred.
- **Interview prep:** role-specific technical, project and behavioral questions with honest answer guidance.
- **Workspace:** responsive light/dark dashboard, synthetic sample mode and exportable JSON analysis report. No resume data is persisted in browser storage or a database by the app.

## Architecture

```text
frontend/           Next.js App Router (static export supported)
  app/              dashboard, theme, demo fixture, API integration
app/
  main.py           REST endpoints, upload limits and error responses
  ai_service.py     Gemini JSON extraction and recommendations
  matching_service.py normalization, evidence and weighted scoring
  career_service.py readiness and interview guidance
  resume_parser.py  text extraction from PDF
  config.py         environment configuration
tests/              unit and API integration tests
```

Live requests go from the browser to FastAPI; Gemini is called exclusively by the backend. The public frontend configuration contains only the API URL, never credentials.

## Run locally on Windows (PowerShell)

From the repository root:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
# Edit .env and set your own GEMINI_API_KEY (do not commit it).
python -m uvicorn app.main:app --reload
```

In a separate terminal:

```powershell
cd frontend
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Open http://localhost:3000. Swagger: http://127.0.0.1:8000/docs. For Linux/macOS use `source .venv/bin/activate` and `cp` instead. Node >= 20.9 and Python 3.12+ recommended. Ensure your Gemini account supports the model configured in `GEMINI_MODEL`.

For the review-only build using synthetic data, set `NEXT_PUBLIC_REVIEW_PREVIEW=true` before `npm run build`. Normal builds leave it false. `npm run start` serves the static export on port 3000. Sample mode never contacts Gemini or sends a PDF.

## API

| Method | Route | Input |
| --- | --- | --- |
| GET | /health | service health |
| POST | /analyze-job | JSON: job_description |
| POST | /analyze-resume | multipart: file (PDF) |
| POST | /match-resume | JSON: job_analysis, resume_analysis |
| POST | /resume-readiness | JSON: resume_analysis |
| POST | /interview-prep | JSON: job_analysis, resume_analysis |

Analysis endpoints return an `analysis` object; pass that inner object to matching, readiness and interview endpoints. Match recommendations are returned in `recommendations`. The deterministic score remains available even if AI recommendations fail.

## Scoring and limitations

When both categories exist, skill match = 70% × required coverage + 30% × preferred coverage. When only one category exists, that category receives the full weight. If no skills are specified, score is 0. Duplicate skills belong to required first. Word-boundary evidence matching is heuristic, not proof of proficiency; it may miss context or infer incorrectly. Missing skills mean not found in the parsed resume, not necessarily absent in a candidate's actual abilities.

Resume content checks are weighted 30/30/15/25 and measure signals only, not ATS parsing, layout quality, authenticity, hiring decisions or guaranteed outcomes. Image-only resumes need OCR (not implemented). AI output may be inaccurate; review suggestions and provide only true qualifications. Live resumes go to the configured Gemini provider for processing. Do not upload private data without permission. Public production deployment will need auth, request limits and a privacy review.

## Tests

```powershell
python -m pytest tests/ -v
cd frontend
npm run typecheck
npm run build
```

Coverage: `python -m pytest --cov=app --cov-report=term-missing` after installing pytest-cov. Model calls are mocked in automated tests; real Gemini credentials are unnecessary. The workflow integration test uses an actual generated PDF and real scoring, with mocked model responses.

## Product research

Feature selection was informed by [Jobscan](https://www.jobscan.co/) (match reports), [Teal](https://www.tealhq.com/tool/cv-checker) (resume checks and skill gaps), and [Resume Worded](https://resumeworded.com/score) (actionable feedback). CareerLens keeps its own original design, scoring and workflow.

## Roadmap

- [x] Backend and dashboard
- [x] Job / resume / skill matching integration
- [x] Resume readiness, learning plan and interview prep
- [x] Automated tests and build
- [ ] User review and live Gemini verification
- [ ] Docker containerization (intentionally deferred)
- [ ] AWS deployment
- [ ] Production security and testing

## Author

Shivanshu Tiwari — [GitHub](https://github.com/shivanshu6264) · [LinkedIn](https://www.linkedin.com/in/shivanshu6264/)
