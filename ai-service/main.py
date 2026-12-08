"""MAILEY AI inference API scaffold.

This service intentionally does not accept or store customer photos yet.
Enable inference only after model/dependency licenses and hosting privacy
terms have been reviewed.
"""
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="MAILEY AI API",
    version="0.1.0",
    description="Private inference API scaffold for MAILEY virtual try-on.",
)

origins = [
    item.strip()
    for item in os.getenv("MAILEY_ALLOWED_ORIGINS", "").split(",")
    if item.strip()
]
if origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins,
        allow_credentials=False,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type", "Authorization"],
    )


@app.get("/health")
def health():
    return {"status": "ok", "service": "mailey-ai", "version": app.version}


@app.get("/v1/capabilities")
def capabilities():
    return {
        "fashion": {"status": "license_review", "engine": None},
        "jewelry": {"status": "planned", "engine": None},
        "uploads_enabled": False,
        "persistent_photo_storage": False,
    }


@app.post("/v1/try-on")
def try_on_not_enabled():
    # Deliberately fail closed: do not receive photos until the selected
    # inference pipeline and its data-retention guarantees are approved.
    raise HTTPException(
        status_code=503,
        detail="Virtual try-on inference is not enabled yet.",
    )
