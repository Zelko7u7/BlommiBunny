# Nosotros y políticas para el catálogo ampliado

Actualización del 22 de noviembre de 2026, solicitada por la propietaria al incorporar prendas y otros artículos a la colección. Alcance exclusivamente frontend y documentación; no modifica productos ni operaciones comerciales.

## Identidad y presentación

Nosotros usa «Tu estilo también florece.» y presenta a Bloomi Bunny como emprendimiento local y virtual de Pasto, Nariño. Tres bloques: Maquillaje y cuidado, Prendas con personalidad y Detalles para descubrir. Incluye orientación de compra por carrito/WhatsApp, contacto y acceso a las seis políticas. Conserva el SVG oficial, lavanda, tipografía, Scroll Reveal y header público sólido en estas rutas.

Pie de página, descripción HTML y textos de presentación del acceso/registro incluyen prendas y detalles. En acceso solo cambia el texto de marca: no se toca el formulario ni la autenticación.

## Datos confirmados y límites

La propietaria confirma que es un emprendimiento local sin NIT y pide utilizar los datos ya guardados: Pasto, atención virtual, WhatsApp +57 324 221 3841, correo bloomibunnyco@gmail.com y redes oficiales. Se conservan esos contactos. No se inventan número tributario, razón social, nombre de la persona vendedora, dirección de notificaciones, cobertura, tarifas, medios de pago, horario o plazos comerciales fijos.

La confirmación de ausencia de NIT no se interpreta como una exención general de obligaciones comerciales o de consumo. Los campos no confirmados se mantienen vacíos y legalProfile.finalized permanece false. La interfaz muestra «Información comercial en revisión» y fecha de actualización; no presenta esta edición como una certificación de cumplimiento ni como aprobación de todos los procesos operativos.

No se recibió una regla nueva de cambios voluntarios: se conserva la ausencia de un plazo adicional fijo y se indica acordar condiciones antes de comprar. Esto no condiciona la garantía, el retracto que proceda ni la solución de una entrega equivocada. No se promete envío gratuito, cobertura nacional, devolución automática de dinero o radicación automática de reclamaciones.

## Rutas conservadas y contenido

| Ruta | Actualización |
| --- | --- |
| /nosotros | Historia ampliada, categorías de la colección, pasos de compra y contacto. |
| /politicas/terminos | Catálogo mixto, tallas/medidas/materiales, tonos/presentación, información previa y confirmación manual. |
| /politicas/envios | Referencias/tallas/tonos, entrega y total acordados; abonos condicionales y soportes, sin cobro web. |
| /politicas/devoluciones | Título «Cambios, garantías y devoluciones». Distingue error, defecto, preferencia de talla/tono, garantía y retracto; cuidado por categoría. |
| /politicas/privacidad | Cuenta, favoritos, compras, tallas/tonos, pagos, atención y conexión del navegador a Cloudinary. Conserva hábeas data y separación de publicidad. |
| /politicas/almacenamiento | Sesión, carrito separado por visitante/cuenta, bienvenida por pestaña, recursos externos y controles del navegador. |
| /politicas/atencion | Orientación sobre tallas/tonos/materiales y reclamaciones por WhatsApp/correo, soportes y seguimiento. |

## Fuentes y criterios de redacción

Se conservan los derechos y las diferencias entre garantía, retracto, cambios por preferencia y producto equivocado. La ampliación del catálogo no se utiliza para excluir de forma general todas las prendas o todos los cosméticos. Base: [Estatuto del Consumidor, Ley 1480 de 2011](https://www1.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306), artículos 7–16, 46–51 y 58, contrastados mediante fuentes oficiales y sus resultados indexados. Algunos portales devolvieron 403/502 al agente; no se declara una comprobación HTTP exitosa de todos los enlaces de referencia.

Se mantiene la información previa de entrega y la devolución aplicable al incumplimiento de comercio electrónico, y se actualiza la formulación del reembolso por retracto: [Ley 2439 de 2024](https://www.funcionpublica.gov.co/eva/gestornormativo/norma_pdf.php?i=257116) y [Sentencia C-192/26, Corte Constitucional](https://www.corteconstitucional.gov.co/relatoria/2026/C-192-26.htm). La decisión de 2026 extiende uniformemente el plazo máximo de quince días calendario al retracto de las modalidades del artículo 47; condiciones de devolución e información para el reembolso conservadas. Se verificó además el [comunicado oficial 22 de 24 de junio de 2026](https://www.corteconstitucional.gov.co/comunicados/comunicado-22-junio-24-de-2026.pdf?v=1791424024260).

Los derechos y tiempos de atención de datos personales se conservan conforme a la [Ley 1581 de 2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981). La conexión de imágenes se describe según el funcionamiento del frontend y la [política de privacidad de Cloudinary](https://cloudinary.com/privacy), sin afirmar acuerdos de tratamiento o ubicaciones específicas no confirmadas.

## Archivos y comprobaciones

- BloomiFront/src/data/legal.ts: historia de la marca, fuentes, seis documentos y fecha; datos privados no agregados.
- BloomiFront/src/components/store/LegalPages.tsx: presentación y navegación, contactos y aviso de revisión.
- BloomiFront/src/styles/legal.css: estilos responsive y lectura de documentos a 16 px.
- BloomiFront/index.html y src/pages/LoginPage.tsx: descripción y copy coherentes con el catálogo ampliado.

Build TypeScript/Vite final aprobado. Chrome aislado verificó siete páginas por seis anchos (375/430/768/1024/1440/1920): 42 combinaciones, un H1 por página, sin desbordamientos, header sólido, seis enlaces de políticas, contactos válidos, ausencia de NIT inventado y enlaces externos con noopener/noreferrer. Verificados también navegación SPA, política desconocida, acceso/registro, protección de /admin sin sesión y retorno a tienda con título correcto.

Contenido comprobado: categorías ampliadas, talla/tono, distinción de derechos, retracto/reembolso, ausencia de plazo voluntario inventado y finalized=false. Cero excepciones JavaScript y cero solicitudes de escritura; no se enviaron mensajes. Capturas de Nosotros375/1440 inspeccionadas. No se ejecutaron pruebas de backend ni operaciones de base.

Copias previas, script, resultados y capturas en .local/legal-refresh-2026-11-22/; conservar. Backend/frontend existentes activos; solo se cierra el navegador aislado. Cambios previos de banners y demás funcionalidades conservados. Sin nuevas dependencias, commit, push o despliegue.
