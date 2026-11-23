import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Mail, MessageCircle, Music2 } from 'lucide-react';
import { legalProfile, whatsappUrl } from '../../data/legal';
import RevealOnScroll from './RevealOnScroll';
import '../../styles/contact.css';

export default function ContactPage() {
  useEffect(() => {
    document.title = 'Contáctanos · Bloomi Bunny';
    return () => { document.title = 'Bloomi Bunny'; };
  }, []);
  const instagram = `@${new URL(legalProfile.instagram).pathname.replaceAll('/', '')}`;
  const tiktok = new URL(legalProfile.tiktok).pathname.replaceAll('/', '');
  const emailHref = `mailto:${legalProfile.email}?subject=${encodeURIComponent('Consulta o soporte · Bloomi Bunny')}`;
  const help = [
    { title: 'Información de productos', text: 'Tallas, medidas, tonos o características de una referencia.', message: 'Hola, Bloomi Bunny. Quisiera orientación para elegir un producto, talla o tono de la colección.' },
    { title: 'Consultas sobre compras', text: 'Disponibilidad, pago y detalles de entrega.', message: 'Hola, Bloomi Bunny. Necesito ayuda con una compra y quisiera consultar sus detalles o entrega.' },
    { title: 'Cambios y garantías', text: 'Solicitudes de cambio o incidencias con un producto recibido.', message: 'Hola, Bloomi Bunny. Quisiera solicitar ayuda con un cambio, una garantía o una incidencia de mi compra.' },
  ];
  return <main className="contact-page">
    <RevealOnScroll as="section" className="contact-intro">
      <h1>Contáctanos</h1>
      <p>Escríbenos para consultar un producto, confirmar los detalles de una compra o solicitar soporte.</p>
      <p className="contact-location">Atención virtual desde {legalProfile.city}, {legalProfile.country}.</p>
    </RevealOnScroll>

    <section className="contact-channels" aria-label="Canales de atención">
      <RevealOnScroll as="section" className="contact-channel contact-whatsapp"><span className="contact-icon"><MessageCircle size={26} aria-hidden="true"/></span><h2>WhatsApp</h2><p>Consulta productos, coordina una compra o solicita ayuda.</p><span className="contact-detail">{legalProfile.whatsappLabel}</span><a className="primary" href={whatsappUrl('Hola, Bloomi Bunny. Necesito ayuda o información sobre sus productos o una compra.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/> Escribir por WhatsApp</a></RevealOnScroll>
      <RevealOnScroll as="section" className="contact-channel"><span className="contact-icon"><Instagram size={26} aria-hidden="true"/></span><h2>Instagram</h2><p>Conoce las novedades y escríbenos desde nuestro perfil oficial.</p><span className="contact-detail">{instagram}</span><a className="primary" href={legalProfile.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={18} aria-hidden="true"/> Ver Instagram</a></RevealOnScroll>
      <RevealOnScroll as="section" className="contact-channel"><span className="contact-icon"><Music2 size={26} aria-hidden="true"/></span><h2>TikTok</h2><p>Descubre nuestros productos y publicaciones en TikTok.</p><span className="contact-detail">{tiktok}</span><a className="primary" href={legalProfile.tiktok} target="_blank" rel="noopener noreferrer"><Music2 size={18} aria-hidden="true"/> Ver TikTok</a></RevealOnScroll>
    </section>

    <RevealOnScroll as="section" className="contact-help"><h2>¿En qué podemos ayudarte?</h2><div className="contact-topics">{help.map(topic => <a key={topic.title} href={whatsappUrl(topic.message)} target="_blank" rel="noopener noreferrer"><strong>{topic.title}</strong><span>{topic.text}</span><span className="contact-topic-action">Consultar por WhatsApp</span></a>)}</div><p className="contact-help-note">Si ya hiciste una compra, incluye la referencia o el soporte disponible y cuéntanos qué ocurrió. No compartas contraseñas ni códigos de verificación.</p></RevealOnScroll>

    <RevealOnScroll as="section" className="contact-questions"><h2>Preguntas frecuentes</h2><details><summary>¿Puedo consultar una talla o un tono antes de comprar?</summary><p>Claro. Cuéntanos qué referencia te interesa y qué necesitas saber sobre talla, medidas, material, presentación o tono. Confirmamos la información disponible antes de acordar tu compra.</p></details><details><summary>¿Cómo reviso un cambio, una garantía o una devolución?</summary><p>Escríbenos por WhatsApp o correo con la referencia y lo ocurrido. Puedes revisar las <Link to="/politicas/devoluciones">condiciones de cambios, garantías y devoluciones</Link> o la información de <Link to="/politicas/atencion">atención y reclamaciones</Link>.</p></details><details><summary>¿Tienen un punto de atención físico?</summary><p>Somos un emprendimiento de atención virtual desde {legalProfile.city}. Los detalles de entrega que correspondan a tu compra se confirman directamente por nuestros canales oficiales.</p></details></RevealOnScroll>
    <p className="contact-email"><Mail size={16} aria-hidden="true"/><span>Si prefieres el correo: <a href={emailHref}>{legalProfile.email}</a></span></p>
  </main>;
}
