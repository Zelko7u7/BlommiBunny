# Contacto y soporte

La página `/contactanos` está enlazada desde el menú principal, el menú móvil y el pie de página. Usa la identidad lavanda y el header sólido de las páginas informativas.

Los datos se mantienen en `BloomiFront/src/data/legal.ts`, dentro de `legalProfile`, compartidos con Nosotros y las políticas:

- WhatsApp: +57 324 221 3841.
- Correo: bloomibunnyco@gmail.com.
- Instagram: @bloomibunny.
- TikTok: @bloomi.bunny.
- Ubicación: Pasto, Nariño, Colombia; atención virtual.

Incluye accesos rápidos, tarjetas de canales, consultas sobre productos, compras y cambios, y preguntas frecuentes con enlaces a políticas. WhatsApp abre un mensaje preparado; el correo abre el cliente de correo del visitante. No existe envío automático ni formulario conectado al backend. No se publican horarios, dirección física o tiempos de respuesta no confirmados.

Implementación en `ContactPage.tsx` y `styles/contact.css`; integración en App, StorePage, StoreHeader y pie de LegalPages. Los controles existentes de búsqueda y carrito siguen disponibles.

Validación del 22 de noviembre de 2026: build TypeScript/Vite aprobado; navegador en 375, 430, 768, 1024, 1440 y 1920 px, sin desbordamientos, con header sólido, enlaces correctos, FAQ con teclado, menú móvil, carrito y búsqueda conservados. Sin errores JavaScript ni solicitudes de escritura API. Evidencias privadas en `.local/contact-page-2026-11-22/`.
