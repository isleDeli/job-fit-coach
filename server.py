"""Job Fit & Skill Gap Coach: the web server for the "Become" front end.

Serves web/index.html and the persona images, and exposes one endpoint that runs
pipeline.py. The visitor's name and "show me as" answer never reach this server;
the page uses them only to pick the persona and fill the badge.

Run: .venv/bin/uvicorn server:app --port 8000
"""

from pathlib import Path

from fastapi import FastAPI, File, Form, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

import pipeline

ROOT = Path(__file__).parent
MAX_PDF_BYTES = 10 * 1024 * 1024

app = FastAPI(title="Job Fit Coach")
app.mount("/assets", StaticFiles(directory=ROOT / "assets"), name="assets")


@app.get("/")
def index():
    return FileResponse(ROOT / "web" / "index.html")


def _error(message: str, status: int = 400):
    return JSONResponse({"error": message}, status_code=status)


@app.post("/api/analyze")
def analyze(
    role: str = Form(""),
    city: str = Form(""),
    years: str = Form(""),
    mode: str = Form("search"),
    posting: str = Form(""),
    resume_text: str = Form(""),
    use_saved: bool = Form(True),
    resume: UploadFile | None = File(None),
):
    role, city = role.strip(), city.strip()
    if not role:
        return _error("add the role you want")
    years_n = int(years) if years.strip().isdigit() else None
    level = pipeline.level_for_years(years_n)

    resume_pdf = None
    if resume is not None and resume.filename:
        resume_pdf = resume.file.read(MAX_PDF_BYTES + 1)
        if len(resume_pdf) > MAX_PDF_BYTES:
            return _error("that PDF is over 10 MB")
        if not resume_pdf.startswith(b"%PDF"):
            return _error("the resume file isn't a PDF")
    if not resume_pdf and not resume_text.strip():
        return _error("add a resume to begin")

    if mode == "paste":
        if not posting.strip():
            return _error("paste a job posting")
        postings, source = pipeline.posting_from_paste(posting), "pasted"
    else:
        postings, source = None, "live"
        if not use_saved:
            try:
                raw = pipeline.fetch_postings(role, city, level=level)
                postings = pipeline.prepare_postings(raw)
                if postings:
                    pipeline.save_sample(role, city, postings)
            except Exception:
                postings = None
        if not postings:
            exact = (pipeline.DATA_DIR / f"{pipeline._slug(role, city)}.json").exists()
            postings = pipeline.load_sample(role, city)
            source = "sample" if exact else "sample-other"
            if not postings:
                return _error("no saved postings yet: try a live search", 404)

    try:
        report = pipeline.analyze(role, postings, resume_text=resume_text,
                                  resume_pdf=resume_pdf, years=years_n)
    except Exception as e:
        return _error(f"the analysis failed: {e}", 502)

    return {
        "report": report,
        "level": level,
        "source": source,
        "postings": [{"title": p["title"], "company": p["company"], "url": p["url"]}
                     for p in postings],
    }
