import os
# Test-only, nonfunctional key. All model calls are mocked.
os.environ.setdefault("GEMINI_API_KEY", "test-only-not-a-real-key")
os.environ.setdefault("GEMINI_MODEL", "gemini-3.5-flash-lite")
