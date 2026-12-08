/* MAILEY on-device vision helpers.
 * MediaPipe Tasks Vision runs inference in the browser; customer photos are
 * passed only to the local WASM/model runtime, never to the MAILEY API.
 */
import { FilesetResolver, PoseLandmarker, HandLandmarker, FaceLandmarker } from
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL = {
  pose: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
  hand: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task",
  face: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
};

let visionFileset;
const detectors = new Map();
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const midpoint = (a, b) => ({x:(a.x+b.x)/2, y:(a.y+b.y)/2});
const distance = (a, b) => Math.hypot(a.x-b.x, a.y-b.y);
const visible = p => !!p && (p.visibility === undefined || p.visibility >= 0.35);

async function getDetector(kind) {
  if (detectors.has(kind)) return detectors.get(kind);
  const promise = (async () => {
    visionFileset ||= await FilesetResolver.forVisionTasks(WASM);
    const options = {
      baseOptions: {modelAssetPath:MODEL[kind]},
      runningMode:"IMAGE",
      numFaces:1,
      numHands:1,
      numPoses:1
    };
    if (kind === "pose") return PoseLandmarker.createFromOptions(visionFileset, options);
    if (kind === "hand") return HandLandmarker.createFromOptions(visionFileset, options);
    return FaceLandmarker.createFromOptions(visionFileset, options);
  })();
  detectors.set(kind, promise);
  try { return await promise; }
  catch (error) { detectors.delete(kind); throw error; }
}

async function detect(image, category) {
  const c = String(category || "").toLowerCase();
  let kind = "face";
  if (c === "moda") kind = "pose";
  else if (c === "pulseras" || c === "anillos") kind = "hand";
  const detector = await getDetector(kind);
  const result = detector.detect(image);

  if (kind === "pose") {
    const p = result.poseLandmarks?.[0];
    if (!p || !visible(p[11]) || !visible(p[12]) || !visible(p[23]) || !visible(p[24])) {
      throw new Error("No detectamos el torso completo. Prueba una foto frontal donde se vean hombros y cadera.");
    }
    const shoulders = midpoint(p[11], p[12]);
    const hips = midpoint(p[23], p[24]);
    const shoulderWidth = distance(p[11], p[12]);
    return {
      x:clamp(shoulders.x,0.05,0.95),
      y:clamp((shoulders.y+hips.y)/2,0.08,0.92),
      scale:clamp(shoulderWidth*2.05,0.12,0.95),
      rotation:Math.atan2(p[12].y-p[11].y,p[12].x-p[11].x)*180/Math.PI,
      label:"Torso detectado"
    };
  }

  if (kind === "hand") {
    const hand = result.handLandmarks?.[0];
    if (!hand) throw new Error("No detectamos una mano. Acerca la muñeca o los dedos y vuelve a intentar.");
    if (c === "pulseras") {
      const wrist=hand[0], indexMcp=hand[5], pinkyMcp=hand[17];
      const width=distance(indexMcp,pinkyMcp);
      return {
        x:clamp(wrist.x,0.03,0.97), y:clamp(wrist.y,0.03,0.97),
        scale:clamp(width*1.15,0.06,0.5),
        rotation:Math.atan2(pinkyMcp.y-indexMcp.y,pinkyMcp.x-indexMcp.x)*180/Math.PI,
        label:"Muñeca detectada"
      };
    }
    const ringMcp=hand[13], ringPip=hand[14];
    return {
      x:clamp(ringMcp.x,0.03,0.97), y:clamp(ringMcp.y,0.03,0.97),
      scale:clamp(distance(ringMcp,ringPip)*1.9,0.045,0.28),
      rotation:Math.atan2(ringPip.y-ringMcp.y,ringPip.x-ringMcp.x)*180/Math.PI,
      label:"Dedo anular detectado"
    };
  }

  const face=result.faceLandmarks?.[0];
  if (!face || !face[234] || !face[454] || !face[152]) {
    throw new Error("No detectamos el rostro. Usa una foto frontal con el rostro y cuello visibles.");
  }
  const left=face[234], right=face[454], chin=face[152];
  const faceWidth=distance(left,right);
  if (c === "aretes") {
    return {
      x:clamp(left.x,0.04,0.96), y:clamp(left.y,0.04,0.96),
      scale:clamp(faceWidth*0.42,0.06,0.42),
      rotation:0, label:"Zona de oreja aproximada detectada"
    };
  }
  return {
    x:clamp((left.x+right.x)/2,0.05,0.95),
    y:clamp(chin.y+faceWidth*0.20,0.05,0.95),
    scale:clamp(faceWidth*0.92,0.08,0.72),
    rotation:0, label:"Cuello detectado"
  };
}

window.MAILEY_VISION = {detect};
