# MAILEY Image Bridge — prototipo

## Objetivo
Importar desde un teléfono imágenes generadas y aprobadas en ChatGPT al repositorio, sin sustituir los originales del catálogo y sin contratar una API de generación.

## Flujo
1. Generar/editar la imagen en ChatGPT.
2. Guardarla en el teléfono.
3. Abrir `/admin/image-import.html`.
4. Crear un Fine-grained Personal Access Token de GitHub limitado al repositorio `mauro14aleman/catalogo-Mailey`, con permiso **Contents: Read and write** y expiración corta.
5. Seleccionar imagen, indicar el producto e introducir el token.
6. El importador crea un archivo nuevo en `assets/generated/` dentro de `feature/mailey-chatgpt-image-bridge`.

## Privacidad y seguridad de esta versión
- El token se solicita en el momento, se mantiene solo en memoria de la página y se limpia al terminar o al cerrar/recargar la pestaña.
- No se usa localStorage, cookies, Supabase ni un backend propio.
- El token viaja desde el navegador directamente a la API oficial de GitHub por HTTPS.
- Esta es una barrera básica, no una solución de seguridad robusta. Mientras la pestaña está abierta, el token puede ser accesible desde las herramientas del navegador o por código malicioso ejecutado en la misma página. Usa un token de corta duración y revócalo al terminar las pruebas.
- GitHub Fine-grained tokens limitan el repositorio y los permisos, pero no garantizan aislamiento por rama. El token puede tener capacidad de escritura en otros contenidos del repositorio mientras esté vigente.
- No colocar tokens en archivos JavaScript, HTML, commits, issues o mensajes.
- La página no publica las imágenes en el catálogo automáticamente. Primero se revisan y luego se decide cómo integrarlas.

## Límites
- JPG, PNG y WebP; máximo 8 MB por imagen.
- Los nombres se normalizan y se añade marca de tiempo para evitar sobrescribir archivos.
- La rama objetivo está fijada en el código para evitar commits accidentales en `main`.
- La generación de imagen ocurre manualmente en ChatGPT; esta página solo importa el archivo ya generado.

## Validación pendiente
- Probar en Android/Chrome con un token real.
- Confirmar permisos del token, CORS de GitHub API y escritura de archivo.
- Revisar imagen guardada desde la URL raw.
- Probar expiración/revocación del token y errores de red.


## Prueba con la cuenta propia de ChatGPT (flujo manual)

La página `probador.html` incorpora un puente manual sin API ni credenciales:
1. El cliente selecciona un producto y carga su fotografía.
2. Confirma que tiene permiso para utilizar la fotografía.
3. Pulsa **Abrir ChatGPT y copiar instrucciones**.
4. En ChatGPT adjunta la fotografía personal y abre/adjunta la fotografía original del producto desde el enlace que ofrece MAILEY. Pega las instrucciones copiadas y genera la imagen.
5. Descarga el resultado desde ChatGPT, vuelve al probador MAILEY y selecciónalo en **Carga aquí la imagen que generaste**.
6. Revisa la vista previa y descarga el resultado.

El resultado se conserva únicamente en la memoria/URL local del navegador durante esa visita. No se sube a GitHub, no se escribe en Supabase y no sustituye las fotografías originales del catálogo. El cliente utiliza su propia cuenta y está sujeto a sus límites y funciones disponibles.

**Limitación de esta beta:** el intercambio no es automático. El cliente cambia entre MAILEY y ChatGPT y adjunta las dos imágenes manualmente. La integración oficial SIWC no se considera implementada en este prototipo.
