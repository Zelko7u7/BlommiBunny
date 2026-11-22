# Encabezado público integrado con las promociones

Implementado el 22 de noviembre de 2026. Se reutiliza un único encabezado público, extraído de StorePage a StoreHeader. El logotipo oficial y los manejadores existentes de acceso, favoritos y carrito se conservan.

## Apariencia y posición

En inicio, con diapositivas disponibles y la página arriba, el header es transparente, sin sombra. El Hero empieza en el borde superior de la ventana y comparte su fondo lavanda con el encabezado. Un degradado suave detrás de los controles mantiene su contraste.

Por corrección posterior de la propietaria, la imagen misma comienza detrás del header: se retiró el padding superior que antes reservaba su espacio. El Hero conserva su margen negativo, pero toda su superficie es ahora el arte clicable. No hay títulos ni descripciones HTML sobre la imagen. El diseño debe llevar sus textos incorporados y dejar libre de información importante la zona superior de los controles.

Desde el primer píxel de desplazamiento, un IntersectionObserver cambia el estado a solid. El marcador mide 1 px y se observa con threshold 1; solo la posición inicial completamente visible permite transparencia. La barra permanece sticky arriba, con fondo #FCF9FF ligeramente translúcido, desenfoque si el navegador lo admite, texto #35204F y sombra suave. Fondo y sombra transicionan durante 300 ms. Volver arriba recupera la transparencia. Ninguno de los estados modifica el tamaño del header.

Las imágenes conservan contain y no se modifican. La altura estable del carrusel contempla el arte más alto de cada versión y un mínimo igual a la altura del header más 240 px. Se retiró el máximo de 800 px de escritorio para permitir ancho completo también en monitores ultraanchos. La antigua elección del arte más panorámico reducía las promociones nuevas al mezclarlas con banners antiguos muy bajos; queda corregida. Móvil mantiene su cálculo anterior, sin límite de 75svh. Pueden quedar bandas verticales de espacio arriba/abajo en artes de distinta proporción, sin estrecharlos a los lados. La referencia de diseño vigente sigue siendo **1920 × 540 web y 900 × 1000 móvil**. El degradado del header mantiene contraste también sobre el banner oscuro real. Márgenes, guías descargables y validación en [Medidas de banners](MEDIDAS_BANNERS.md).

Ficha, favoritos, Nosotros y políticas empiezan sólidos. Sin banners publicados, con error de consulta o cuando fallan todas las imágenes, el carrusel desaparece y el header queda sólido. El marcador pertenece al carrusel que realmente se renderiza, no solo a la respuesta de la API.

## Navegación y accesibilidad

En escritorio se mantiene la navegación horizontal. Hasta 899 px, el botón de menú acompaña la búsqueda y abre una lista con fondo sólido, sin desplazar el contenido. Ofrece aria-expanded, cierre por Escape con retorno del foco, cierre al navegar, al pulsar fuera y al volver a escritorio. Los controles del encabezado tienen un área mínima de 44 × 44 px.

ResizeObserver mide la altura del header y actualiza una variable CSS del layout público; no hay listener de scroll. El catálogo y los controles usan un margen de desplazamiento que compensa el encabezado fijo. Los enlaces directos a #catalogo se ajustan también cuando los banners llegan después de la navegación inicial. Sin IntersectionObserver se conserva la apariencia sólida.

Los observadores y listeners se limpian al desmontar. prefers-reduced-motion elimina las transiciones. El Splash Screen mantiene su recurso, palabras, duración y funcionamiento por sesión. No hay cambios en panel administrativo, backend, base de datos, Cloudinary ni reglas comerciales.

## Archivos

- BloomiFront/src/components/store/StoreHeader.tsx: encabezado existente y menú público responsive.
- BloomiFront/src/hooks/useStoreHeader.ts: altura real y estado visual por marcador del Hero.
- BloomiFront/src/components/store/StoreHero.tsx: paso de la referencia al carrusel dinámico.
- BloomiFront/src/components/store/BannerCarousel.tsx: imágenes sin captions, proporciones y marcador no interactivo que desaparece si no hay diapositivas visibles; conserva navegación, gestos, enlaces y temporizadores existentes.
- BloomiFront/src/pages/StorePage.tsx: integración con acciones existentes, rutas y ancla del catálogo.
- BloomiFront/src/styles/store-header.css: estados, zona segura del Hero, posición sticky y menú.
- BloomiFront/src/main.tsx: carga de estilos después de las reglas públicas anteriores.

Referencia de comportamiento proporcionada por la propietaria: https://tiendalumi.com. La identidad, imágenes y colores siguen siendo los de Bloomi Bunny.

## Validación vigente: imagen preparada y superposición real

Build TypeScript/Vite final y 57 pruebas frontend aprobados. Navegador a 375/430/768/1024/1440/1920 px: imagen y Hero desde y=0 detrás del header, sin captions, fondo transparente inicialmente, sólido con scrollY=1 y durante el resto del desplazamiento, retorno a transparencia y posición del catálogo invariable entre estados. Sin desbordamiento ni cambio de altura del header.

Formulario administrativo probado con subida y guardado interceptados en el navegador, sin escribir textos: nombre y etiqueta accesible generados, headline/description vacíos, preview de imagen sola y diseño a 375/1440 px. También clic real del banner, rutas sólidas, ancla directa, lista vacía/error de API, imágenes fallidas, arte propio de escritorio/móvil simulado, splash sin repetición, autoplay y movimiento reducido. Cero excepciones JS y cero escrituras reales API. Evidencias en .local/image-only-banners-2026-11-22/results.json y edges.json. Sin cambios backend, PostgreSQL o Cloudinary. Servicios activos.

## Validación de la primera implementación, sustituida visualmente

Build TypeScript/Vite final aprobado y 57 pruebas frontend existentes aprobadas. Navegador aislado a 375/430/768/1024/1440/1920 px: transparente arriba, Hero desde y=0, zona segura, enlaces clicables, cambio a sólido, posición sticky y retorno a transparencia. La altura del header y la posición documental del catálogo permanecen iguales al cambiar de estado; sin desbordamiento horizontal. El área de imagen de escritorio mantiene exactamente 310 px y contain, incluida una corrección del tamaño mínimo implícito de su fila grid en pantallas anchas.

También se comprobaron menú sólido/Escape/foco, otras rutas públicas, enlace real de banner y entrada directa a #catalogo, colores alternativos simulados, ausencia de banners, API con error, todas las imágenes fallidas, Splash Screen sin repetición y avance automático de seis segundos. Navegación SPA y ausencia de IntersectionObserver/ResizeObserver verificadas por separado. Controles ADMIN a 375 px con sesión y favoritos simulados solo en navegador, sin crear cuentas reales; acceso administrativo sin sesión sigue redirigiendo a login.

Cero excepciones JavaScript y cero escrituras API durante el verificador. Escenarios de error y colores se interceptaron exclusivamente en el navegador, sin cambios remotos. Capturas/resultados privados en .local/sticky-header-2026-11-22/, con browser-results.json y edge-results.json. Backend y frontend existentes conservados activos. No se ejecutaron pruebas backend, migraciones, operaciones comerciales, subidas, commit ni push.
