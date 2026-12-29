"""Exercise the running stack without a Gemini key or personal data."""

import json
import os
from urllib.error import HTTPError
from urllib.request import Request, urlopen

FRONTEND = os.getenv("FRONTEND_URL", "http://127.0.0.1:3000").rstrip("/")
BACKEND = os.getenv("BACKEND_URL", "http://127.0.0.1:8000").rstrip("/")


def get_json(url, payload=None):
    if payload is None:
        request = Request(url)
    else:
        request = Request(
            url,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
    with urlopen(request, timeout=15) as response:
        return json.load(response)


def expect_status(request, status):
    try:
        with urlopen(request, timeout=15) as response:
            actual = response.status
    except HTTPError as error:
        actual = error.code
    assert actual == status, f"Expected HTTP {status}, received {actual}"


def main():
    with urlopen(FRONTEND + "/", timeout=15) as response:
        assert response.status == 200
        assert "CareerLens" in response.read().decode("utf-8")
    print("PASS: frontend HTML")

    direct = get_json(BACKEND + "/health")
    proxied = get_json(FRONTEND + "/api/health")
    assert direct["status"] == "healthy" and direct == proxied
    print("PASS: backend health and reverse proxy")

    resume = {
        "programming_languages": ["Python"],
        "frameworks_and_libraries": ["FastAPI"],
        "projects": ["API service with 20 tests"],
        "education": ["Computer Science"],
    }
    match = get_json(
        FRONTEND + "/api/match-resume",
        {
            "job_analysis": {
                "job_title": "Python Developer",
                "required_skills": ["Python"],
                "preferred_skills": ["FastAPI"],
            },
            "resume_analysis": resume,
        },
    )
    assert match["match_score"] == 100 and not match["missing_skills"]
    print("PASS: required and preferred skill matching")

    readiness = get_json(
        FRONTEND + "/api/resume-readiness", {"resume_analysis": resume}
    )
    assert readiness["score"] == 100 and len(readiness["checks"]) == 4
    print("PASS: resume readiness")

    expect_status(
        Request(
            FRONTEND + "/api/analyze-job",
            data=b'{"job_description":"too short"}',
            headers={"Content-Type": "application/json"},
            method="POST",
        ),
        422,
    )
    print("PASS: job description validation")

    boundary = "CareerLensSmokeBoundary"
    body = (
        f"--{boundary}\r\n"
        'Content-Disposition: form-data; name="file"; filename="sample.txt"\r\n'
        "Content-Type: text/plain\r\n\r\n"
        f"Not a PDF\r\n--{boundary}--\r\n"
    ).encode("utf-8")
    expect_status(
        Request(
            FRONTEND + "/api/analyze-resume",
            data=body,
            headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
            method="POST",
        ),
        400,
    )
    print("PASS: multipart upload and file validation")


if __name__ == "__main__":
    main()
