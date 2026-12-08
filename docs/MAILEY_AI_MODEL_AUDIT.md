# MAILEY AI — model and license audit

Review date: 2026-12-08

This is a technical screening, not legal advice. Before commercial release,
review the exact license files for the code, every checkpoint, base model,
preprocessor, dataset, and hosted runtime.

## Clothing try-on candidates

| Candidate | Core code / weights | Current decision |
|---|---|---|
| FASHN VTON v1.5 | Apache-2.0 | Do not deploy its published full pipeline yet |
| Leffa | MIT on its public code/model card | Candidate for deeper dependency and dataset audit |
| CatVTON | CC BY-NC-SA 4.0 | Exclude from commercial use without separate permission |
| IDM-VTON | CC BY-NC-SA 4.0 | Exclude from commercial use without separate permission |

### FASHN VTON v1.5

The model's official project page and repository state Apache-2.0 for the
core model. It is a promising technical fit for flat-lay clothing images.
However, its pipeline imports `fashn-human-parser` and initializes that
component for human parsing. The parser model card identifies the NVIDIA
SegFormer license. NVIDIA's SegFormer license restricts use to non-commercial
research/evaluation. Therefore the published pipeline is not cleared for
MAILEY commercial use as-is. A replacement parser or written commercial
permission is required.

Sources:
- https://github.com/fashn-AI/fashn-vton-1.5
- https://huggingface.co/fashn-ai/fashn-vton-1.5
- https://github.com/fashn-AI/fashn-vton-1.5/blob/main/src/fashn_vton/pipeline.py
- https://github.com/fashn-AI/fashn-human-parser
- https://github.com/NVlabs/SegFormer/blob/master/LICENSE

### Leffa

The public Leffa repository and Hugging Face model card identify MIT. Its
demo pipeline acknowledges use of SCHP and DensePose for preprocessing and
uses pretrained diffusion checkpoints. The licenses and provenance of every
supporting model, checkpoint, dataset, and training asset must be reviewed
individually before commercial deployment.

Sources:
- https://github.com/franciszzj/Leffa
- https://huggingface.co/franciszzj/Leffa
- https://huggingface.co/spaces/franciszzj/Leffa

### Excluded research models

CatVTON and IDM-VTON publish CC BY-NC-SA 4.0 terms for their code/checkpoints.
They must not be integrated into a commercial storefront unless separate
commercial permission is obtained.

Sources:
- https://github.com/Zheng-Chong/CatVTON
- https://huggingface.co/zhengchong/CatVTON
- https://huggingface.co/auserindisguise/IDM-VTON

## Jewelry try-on

Preferred initial direction: deterministic compositing driven by browser-side
face, hand, and pose landmarks. MediaPipe Tasks Vision offers face and hand
landmarker APIs and documents on-device processing. Its privacy notice says
input media is processed on-device, while usage/performance metrics may still
be sent. Review that notice and consider self-hosting JS/WASM/model assets.

Sources:
- https://developers.google.com/edge/api/mediapipe/js/tasks-vision
- https://github.com/google-ai-edge/mediapipe

## Free-cloud limits

Hugging Face documents a free ZeroGPU allowance of 5 minutes of GPU time per
day for a free account and a 120-second maximum per GPU function. Free ZeroGPU
is appropriate for controlled prototypes, not a guaranteed production service.
Do not send real customer photographs to public demo Spaces.

Sources:
- https://huggingface.co/docs/hub/spaces-zerogpu
- https://huggingface.co/docs/hub/spaces-overview

## Release gate

No model enters commercial production until all model weights, base checkpoints,
parsers, pose estimators, datasets, and transitive dependencies have clear
commercial terms. No customer photo is sent to a cloud inference host until
its retention, logging, region, subprocessors, access control, and deletion
behavior have been reviewed.
