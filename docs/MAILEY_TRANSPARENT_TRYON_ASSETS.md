# MAILEY — Recursos transparentes para el probador

## Objetivo
Cada producto conserva su fotografía comercial original y puede tener una segunda imagen PNG con transparencia real para el probador. El PNG se prepara una sola vez y se reutiliza en todas las composiciones. No se genera ni se altera automáticamente la fotografía comercial.

## Rama de prueba
`feature/mailey-transparent-product-assets`

## Flujo de preparación
1. Abrir la fotografía original del producto.
2. Recortar/eliminar el fondo con una herramienta de edición de imágenes.
3. Conservar detalles, bordes, textura, costuras, estampados y proporciones. No reconstruir ni rediseñar el producto.
4. Exportar como PNG RGBA con fondo transparente (canal alfa), no como JPG ni como PNG con fondo blanco.
5. Mantener el producto completo, centrado y con un margen transparente alrededor. Evitar cambiar la perspectiva o deformar la pieza.
6. Para ropa, priorizar fotografías frontales y prendas extendidas o en maniquí. La persona del probador debe tener una orientación compatible.
7. Subir el PNG a Supabase Storage y copiar su URL pública.

## Datos esperados en Supabase
La tabla `public.catalog_products` utiliza el campo opcional `tryon_image_url` para la URL del PNG transparente. La imagen comercial permanece en `image_url`. El probador prefiere `tryon_image_url` y utiliza la imagen comercial como respaldo para productos antiguos.

Si el campo todavía no existe, ejecutar esta migración manualmente en el SQL Editor de Supabase, después de revisar el esquema:

```sql
alter table public.catalog_products
add column if not exists tryon_image_url text;
```

No se ejecutó ninguna modificación de esquema ni de políticas de Supabase desde esta rama.

## Almacenamiento
Crear manualmente un bucket público llamado `tryon-assets` en Storage, o utilizar un bucket existente con permisos equivalentes. Una ruta sugerida es `products/{product-code}.png`. El bucket debe permitir lectura pública de los recursos del probador. Restringir las cargas y cambios a administradores; no incluir claves secretas ni service_role en el navegador.

## Parámetros de colocación
El probador conserva los controles locales de escala, posición, rotación y opacidad. La calibración inicial actual es genérica; esta rama todavía no persiste parámetros individuales por producto. La siguiente fase puede agregar columnas como `tryon_scale`, `tryon_offset_x`, `tryon_offset_y` y `tryon_rotation` después de validar la experiencia visual.

## Limitaciones conocidas
- Una superposición PNG no deforma la prenda para seguir las curvas del cuerpo.
- La perspectiva de la prenda y de la fotografía de la persona debe ser compatible.
- El producto debe revisarse visualmente antes de publicarlo.
- Las fotos del cliente se componen en el navegador y no se suben a Supabase por este flujo.
