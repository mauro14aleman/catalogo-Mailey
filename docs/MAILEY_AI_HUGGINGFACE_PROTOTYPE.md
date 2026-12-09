# MAILEY AI — Hugging Face prototype integration

## Scope
This branch adds an experimental browser-side integration from the MAILEY try-on page to the public FASHN VTON 1.5 Hugging Face Space:

- Space: https://huggingface.co/spaces/fashn-ai/fashn-vton-1.5
- Runtime endpoint: https://fashn-ai-fashn-vton-1-5.hf.space
- Gradio API function: `try_on`

The browser converts the selected person and catalog garment images to JPEG blobs, uploads them to the Space's temporary Gradio upload endpoint, starts `/gradio_api/call/try_on`, waits for the result event, and displays the generated output.

## User choices
- Person photo: camera capture or gallery upload (already implemented in the preview).
- Garment class: tops, bottoms, one-pieces.
- Garment photo type: flat-lay (default) or model-worn.
- The AI generation button is separate from local MediaPipe landmark placement.

## Privacy and operational caveats
- When the customer chooses generative try-on, both images leave the browser and are sent to the public Hugging Face Space. This is not local-only processing.
- MAILEY does not deliberately save these photos to Supabase or its own database. Gradio/Hugging Face may create temporary upload and result files; retention and deletion are governed by the Space platform and its operators. Do not promise immediate deletion or zero retention.
- No Hugging Face token or private credential is embedded in browser code.
- The public ZeroGPU demo has limited free quota and may queue, sleep, or reject requests. Free quota is not production capacity.
- The Space/API call has not yet been end-to-end validated from the deployed MAILEY domain. Browser CORS, Gradio API compatibility, Space availability, and product-image CORS must be tested.
- The catalog product image must be exportable from canvas. If its storage host does not allow CORS, the browser will stop before upload and explain the issue.

## Model and commercial-use gate
FASHN VTON 1.5 model weights/code are published under Apache-2.0, but the upstream README lists third-party dependencies including FASHN Human Parser with a separate license. Resolve and document every dependency's license before any commercial launch. This branch is a prototype only.

The model supports `tops`, `bottoms`, and `one-pieces`; it is not a jewelry try-on model. Jewelry remains on the existing separate landmark/overlay path until a suitable licensed jewelry model is selected.

## Deployment
This branch is intentionally separate. Do not merge into `main` or change Supabase for this prototype. To test in GitHub Pages, the Pages publishing branch would need to be switched to this branch or its files promoted to the existing preview publishing branch after review.
