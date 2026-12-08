# MAILEY Virtual Try-On — MVP de composición local

## Alcance de esta entrega

Esta fase implementa un editor de composición de imágenes que funciona en el navegador. No utiliza un modelo generativo ni envía fotografías personales a un backend.

### Flujo
1. El catálogo carga productos disponibles desde la vista pública `catalog_products` (o desde `window.MAILEY_PRODUCTS` como alternativa).
2. El cliente selecciona Moda o Joyería y elige una pieza.
3. El cliente carga una foto JPG, PNG o WebP de hasta 10 MB.
4. El navegador compone la foto y la imagen del producto en un canvas.
5. El cliente arrastra la pieza y ajusta tamaño, rotación y opacidad.
6. El cliente selecciona integración normal o multiplicar, mueve la pieza con mouse o táctil y puede afinar su posición con flechas del teclado.
7. El cliente descarga el resultado como PNG.

## Zonas recomendadas por categoría

- Moda: foto de cuerpo completo.
- Pulseras: acercamiento de muñeca y mano.
- Aretes: rostro con orejas visibles.
- Cadenas: rostro, cuello y parte superior del pecho.
- Anillos: acercamiento de mano y dedos.

La posición inicial es una sugerencia y se puede ajustar manualmente.

## Requisitos de las imágenes de producto

- Preferir PNG con fondo transparente para una composición limpia.
- Si la imagen tiene fondo blanco, el editor utiliza mezcla multiplicativa para atenuar el fondo; no equivale a una segmentación perfecta.
- El editor ofrece modo normal para PNG transparente y modo multiplicar para imágenes con fondo claro.
- Se exige confirmar permiso para usar la fotografía antes de habilitar la composición.
- Las imágenes alojadas en otro dominio deben permitir CORS para que el navegador pueda exportar el canvas. Si el alojamiento bloquea CORS, la exportación puede fallar y habrá que corregir la configuración del servidor de imágenes.

## Modelos de visión integrados\n\n- MediaPipe Tasks Vision 0.10.14 se carga bajo demanda desde jsDelivr. Los pesos oficiales se descargan desde Google Cloud Storage.\n- Pose Landmarker Lite: hombros y cadera para sugerir la ubicación de prendas.\n- Hand Landmarker: muñeca y dedo anular para sugerir pulseras y anillos.\n- Face Landmarker: puntos faciales para aproximar la ubicación de aretes y cadenas.\n- Los modelos procesan la fotografía en el navegador. MediaPipe indica que la entrada no se envía a Google, aunque la API puede enviar métricas técnicas de uso y rendimiento. La interfaz informa este punto.\n- La ubicación de joyas es una sugerencia geométrica; no equivale a oclusión, seguimiento 3D ni prueba realista.\n\n## Privacidad

- La foto de la persona se lee con un objeto URL local y se procesa en el canvas del navegador.
- No se envía la fotografía a `ai-service`.
- No se guarda en Supabase ni en almacenamiento persistente.
- El objeto URL se revoca al retirar la foto o al cerrar la página.

## Límites conocidos

- Esta versión es una composición manual asistida, no una prueba de ajuste, talla ni simulación anatómica.
- Los modelos detectan puntos de referencia de cuerpo, rostro y manos en el dispositivo. La ubicación de orejas y cuello es aproximada.
- No elimina fondos complejos ni deforma la prenda para adaptarla al cuerpo; el MVP usa superposición 2D.
- La fidelidad depende de la calidad, perspectiva, proporción y fondo de la imagen original del producto.
- El motor de IA especializado sigue deshabilitado. Su activación requiere completar auditoría de licencias, privacidad y alojamiento.

## Próximas pruebas

1. Probar cadenas con un PNG transparente.
2. Probar aretes y pulseras con fotos de referencia adecuadas.
3. Probar prendas con fotografía de cuerpo completo.
4. Verificar exportación PNG en Android y escritorio.
5. Evaluar segmentación automática y modelos especializados solo después de validar este MVP.

## Estado de despliegue

Los cambios están en `feature/mailey-ai`. No se modificó `main`, producción ni Supabase y no se desplegó ningún servicio.
