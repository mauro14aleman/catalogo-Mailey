# MAILEY AI — architecture and MVP

## Approved project constraints

- Existing MAILEY catalog remains the production storefront.
- Development only on `feature/mailey-ai`.
- Initial budget: USD 0; no paid service or hardware upgrade without approval.
- Original MAILEY product photographs remain the source of truth.
- Customer photographs are temporary by design.
- AI inference is isolated from GitHub Pages and the catalog backend.

## Target architecture

```text
MAILEY catalog (GitHub Pages)
  ├── Existing product catalog and WhatsApp checkout
  └── Virtual Try-On UI
       ├── Product selection from published catalog
       ├── Local photo preview and validation
       └── Consent and submit action
              |
              v
       MAILEY AI API (separate service)
          ├── Authentication / rate limits
          ├── Temporary in-memory image handling
          ├── Fashion inference adapter
          └── Jewelry landmark/compositing adapter
              |
              v
       Temporary result returned to browser
       No customer-photo persistence by default
```

## MVP sequence

### Stage 0 — safe foundation (current)

- Isolated development branch.
- Try-on entry point and local photo preview.
- API scaffold with inference disabled.
- Model and dependency license audit.
- No customer photo upload to a server.

### Stage 1 — jewelry proof of concept

- Use browser-side landmark detection where feasible.
- Begin with earrings and necklace placement; then wrist and rings.
- Use original MAILEY product images.
- Add transparent product cutouts only as derived working assets; never replace
  or overwrite original product photography.
- Compare placement quality on approved test images.

### Stage 2 — clothing proof of concept

- Evaluate FASHN VTON v1.5 as a candidate.
- The core model is Apache-2.0, but its human-parser dependency points to
  NVIDIA SegFormer terms that restrict use to non-commercial research or
  evaluation. Do not deploy this full pipeline commercially until that
  dependency is replaced or licensed.
- Verify all weights, pose models, datasets, and transitive dependencies.
- Benchmark with a GPU. The current PC is for development and QA, not assumed
  to be the production inference host.

### Free-cloud feasibility

- Hugging Face ZeroGPU offers a free personal tier, but it is quota-limited:
  the published free-account allowance is 5 minutes of GPU time per day, and
  each GPU function has a 120-second maximum. This is suitable for a prototype
  and controlled tests, not a dependable customer-facing service-level
  guarantee.
- Standard CPU Basic Spaces are free compute in the published hardware table,
  but diffusion inference requires a suitable GPU; a free CPU Space is not a
  substitute for GPU inference.
- No customer photo should be sent to a public demo Space. A cloud deployment
  must be reviewed for visibility, access controls, logs, temporary files,
  retention, region and subprocessors before accepting real customer images.

### Stage 3 — private cloud test

- Choose a cloud host only after reviewing image retention, logs, region,
  subprocessors, secrets, and deletion behavior.
- Use synthetic or owner-approved test photos first.
- Add upload endpoint only after the full pipeline and privacy controls pass.
- Enforce request limits, authentication, rate limiting, image validation,
  timeouts, and automatic cleanup.

### Stage 4 — controlled release

- Limited pilot with explicit user consent.
- Confirm output quality and product fidelity.
- Add monitoring that excludes image contents and personal identifiers.
- Production promotion requires explicit approval.

## Acceptance criteria

- Public catalog works if the AI service is unavailable.
- Original product assets are never overwritten.
- Customer images are not persisted.
- No model or dependency with non-commercial or unclear terms enters the
  commercial path.
- The UI clearly states that virtual output is illustrative, not a size or fit
  guarantee.
