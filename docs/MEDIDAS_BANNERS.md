# Medidas de diseño de banners

## Medidas finales aceptadas

Estas medidas sustituyen la recomendación inicial de 1920 × 800 y 900 × 1200 que se conserva más abajo como historial de las primeras comprobaciones.

| Versión | Lienzo | Arriba | Cada lado | Abajo | Área segura |
| --- | --- | --- | --- | --- | --- |
| Web | **1920 × 540 px** | 270 px | 160 px | 80 px | 1600 × 190 px; x160–1760, y270–460 |
| Móvil | **900 × 1000 px** | 400 px | 144 px | 120 px | 612 × 480 px; x144–756, y400–880 |

Extiende el fondo hasta los bordes: los márgenes son guías internas para el contenido importante, sin marcos blancos. Prepara ambas versiones con la misma proporción para todas las promociones. Las plantillas PNG/SVG enlazadas más abajo corresponden al formato anterior; no son plantillas de estas medidas finales. Las alturas observadas del historial tampoco describen este formato más bajo.

## Historial del formato inicial

Referencia inicial del 22 de noviembre de 2026, sustituida por la tabla final anterior. Preparar dos versiones de cada promoción y subirlas a Imagen de escritorio e Imagen para móvil.

| Diseño | Lienzo, ancho × alto | Zona superior | Margen por lado | Zona inferior |
| --- | --- | --- | --- | --- |
| Web y tablet desde 768 px | **1920 × 800 px** | **400 px** | **160 px** | **120 px** |
| Móvil hasta 767 px | **900 × 1200 px** | **400 px** | **144 px** | **120 px** |

Estos márgenes son áreas de seguridad dentro del diseño, no bordes blancos ni espacio añadido al archivo. Extender el fondo, color, textura y decoración hasta los cuatro bordes. Reservar la zona superior para el header transparente; no colocar allí títulos, precios, condiciones o productos esenciales. Los márgenes laterales protegen frente a las flechas y el inferior frente a los indicadores.

Área para el mensaje importante, medida desde la esquina superior izquierda del archivo:

- Web: x entre 160 y 1760; y entre 400 y 680. Rectángulo de 1600 × 280 px.
- Móvil: x entre 144 y 756; y entre 400 y 1080. Rectángulo de 612 × 680 px.

En Canva u otro editor, crear el lienzo con esas dimensiones y colocar guías en las coordenadas anteriores. Usar un título breve y poco texto. Como orientación, títulos de 72–96 px en el archivo web y 64–80 px en móvil; texto secundario de al menos 42 px en ambos. Son tamaños dentro del archivo de diseño, no tamaños CSS. Revisar el arte reducido, especialmente web a 768 px y móvil a 375 px.

Exportar WebP, PNG o JPG; preferir menos de 1 MB cuando la calidad lo permita y respetar el límite de subida de 5 MB. No incluir las líneas o etiquetas de las guías en el arte final. Toda la imagen será clicable y los textos deben venir incorporados en el diseño.

Guías de construcción descargables:

- [Web PNG, 1920 × 800](plantillas/banner-web-1920x800.png) · [Web SVG editable](plantillas/banner-web-1920x800.svg).
- [Móvil PNG, 900 × 1200](plantillas/banner-movil-900x1200.png) · [Móvil SVG editable](plantillas/banner-movil-900x1200.svg).

## Comportamiento y comprobación

El carrusel utiliza todo el ancho y conserva contain: no deforma ni recorta las imágenes. Su altura mínima aumentó 60 px, de header + 180 a header + 240 px. En escritorio la altura contempla el arte más alto y no tiene el antiguo máximo de 800 px: así una pantalla ultraancha también permite mostrar el arte de lado a lado. Móvil conserva la proporción sin el antiguo límite de 75svh, para no estrechar el arte en ventanas bajas. Cuando se mezclan formatos, los más panorámicos pueden dejar bandas arriba y abajo; subir ambas versiones y usar el mismo formato en todas las promociones reduce esas diferencias.

Con los artes recomendados, alturas observadas aproximadas: 500 px a 375, 573 px a 430, 398 px a 768, 427 px a 1024, 600 px a 1440 y 800 px a 1920. El alto del header puede variar con el contenido y las preferencias de texto del navegador; los márgenes se comprobaron con la presentación normal actual.

Build con tipos aprobado. Navegador aislado verificó los seis anchos, zona de texto por debajo del header, margen lateral para controles, margen inferior para indicadores, imagen completa, ausencia de desbordamientos y cambio a sólido desde scrollY=1. También móvil de 375 × 600: el banner mantiene 500 px y todo el ancho. Los artes de prueba se interceptaron solo en navegador, sin subidas ni cambios de banners reales. Evidencias en .local/banner-sizing-2026-11-22/results.json y capturas.

Corrección posterior de ancho comprobada con el banner real 1942×809 y móvil1086×1448: ambos conservan las proporciones recomendadas y no necesitan rehacerse. Antes, al coexistir con los artes antiguos1800×310, el nuevo banner se reducía a unos925px dentro de1425px disponibles. Ahora utiliza todo el ancho, incluso a2560px, con visitante y controles ADMIN simulados. Versión móvil conservada. Evidencias .local/full-width-banner-2026-11-22/before.json y after.json.
