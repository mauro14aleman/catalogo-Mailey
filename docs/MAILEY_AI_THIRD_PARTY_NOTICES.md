# Avisos de terceros — MAILEY AI

## MediaPipe Tasks Vision

MAILEY AI usa MediaPipe Tasks Vision para ejecutar detección de puntos de referencia en el navegador.

- Paquete: `@mediapipe/tasks-vision` 0.10.14
- Licencia del proyecto MediaPipe: Apache License 2.0
- Documentación: https://developers.google.com/edge/mediapipe/solutions/setup_web
- Código fuente: https://github.com/google-ai-edge/mediapipe

### Modelos utilizados

Los siguientes modelos se descargan desde los artefactos oficiales de Google:

- Pose Landmarker Lite: https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task
- Hand Landmarker: https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task
- Face Landmarker: https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task

Los model cards publicados para estos modelos identifican Apache License 2.0. Antes de una distribución comercial final, conservar los model cards y el texto completo de Apache 2.0 junto con el paquete de publicación.

## Privacidad y telemetría

La inferencia de imágenes se ejecuta en el dispositivo. MediaPipe indica que los datos de entrada no se envían a los servidores de Google; su aviso también indica que puede enviar métricas técnicas de rendimiento y utilización. La interfaz de MAILEY informa al usuario de esta telemetría. No enviar fotos, nombres de archivo ni metadatos personales a analítica.

## Alcance de esta integración

Estos modelos estiman puntos de referencia y ayudan a colocar una imagen de producto. No son un modelo generativo de Virtual Try-On, no segmentan automáticamente las prendas para esta interfaz y no garantizan ajuste de talla, oclusión ni deformación realista de la ropa.
