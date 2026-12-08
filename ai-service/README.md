# MAILEY AI API (scaffold)

This is a deliberately disabled API skeleton. It is not deployed and it does
not accept, store, or process customer photographs.

## Local development

Python 3.10+ is recommended.

```bash
cd ai-service
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Check:

- `GET /health`
- `GET /v1/capabilities`
- `POST /v1/try-on` returns HTTP 503 until a licensed engine is approved.

## Privacy-by-design rules

1. Never write customer photos or generated images to disk, object storage,
   analytics, logs, or a database by default.
2. Process images in memory and explicitly release references after inference.
3. Do not log request bodies, image bytes, filenames, or personal metadata.
4. Enforce image MIME/signature checks, dimension and byte-size limits,
   rate limits, and request timeouts before enabling uploads.
5. Keep API secrets in hosting-provider secret storage, never in GitHub files
   or browser JavaScript.
6. Do not deploy or enable uploads until the cloud provider's data retention,
   region, subprocessors, and deletion terms are reviewed.
7. Keep the inference API separate from the public catalog. API failure must
   never interrupt browsing, stock display, or WhatsApp checkout.

## Model selection status

- CatVTON and IDM-VTON: excluded from commercial production unless separate
  commercial permission is obtained.
- FASHN VTON v1.5: promising candidate; its core code and weights are
  Apache-2.0. Its published pipeline also references a human-parser component
  under NVIDIA SegFormer terms, which are non-commercial. That dependency
  must be replaced or separately licensed before commercial deployment.
- Jewelry: evaluate browser-side MediaPipe landmarks and deterministic
  compositing first. Verify every model asset's license independently.

## Current limitations

The API is a scaffold only. No inference engine, cloud deployment, photo
upload endpoint, customer account, or storage bucket has been configured.
