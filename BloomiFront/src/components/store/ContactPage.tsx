import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HeartHandshake, Instagram, Mail, MapPin, MessageCircle, Music2 } from 'lucide-react';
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
    { title: 'Elegir mi próximo favorito', text: 'Tallas, medidas, tonos o detalles de un producto.', message: 'Hola, Bloomi Bunny. Quisiera orientación para elegir un producto, talla o tono de la colección.' },
    { title: 'Consultar una compra', text: 'Disponibilidad, pago o entrega de tu selección.', message: 'Hola, Bloomi Bunny. Necesito ayuda con una compra y quisiera consultar sus detalles o entrega.' },
    { title: 'Cambios y soporte', text: 'Cuéntanos qué pasó para revisar tu caso.', message: 'Hola, Bloomi Bunny. Quisiera solicitar ayuda con un cambio, una garantía o una incidencia de mi compra.' },
  ];
  return <main className="contact-page">
    <RevealOnScroll as="section" className="contact-intro">
      <div><span className="eyebrow">CONTÁCTANOS</span><h1>Estamos cerquita,<br/>también en lo virtual.</h1><p>¿Una talla, un tono o una compra que necesita ayuda? En Bloomi Bunny queremos escucharte y acompañarte a encontrar una respuesta.</p><div className="contact-intro-actions"><a className="primary" href={whatsappUrl('Hola, Bloomi Bunny. Necesito ayuda o información sobre sus productos o una compra.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/> WhatsApp</a><a href={emailHref}><Mail size={18} aria-hidden="true"/> Correo</a></div></div>
      <div className="contact-location"><span className="contact-icon"><HeartHandshake size={30} aria-hidden="true"/></span><strong>Hablemos a tu manera ♡</strong><p><MapPin size={16} aria-hidden="true"/> {legalProfile.city}, {legalProfile.country}</p><span>Emprendimiento local · Atención virtual</span></div>
    </RevealOnScroll>

    <section className="contact-channels" aria-label="Canales de atención">
      <RevealOnScroll as="section" className="contact-channel contact-whatsapp"><span className="contact-icon"><MessageCircle size={26} aria-hidden="true"/></span><h2>Conversemos por WhatsApp</h2><p>Para orientarte sobre la colección, coordinar una compra o pedir soporte.</p><span className="contact-detail">{legalProfile.whatsappLabel}</span><a className="primary" href={whatsappUrl('Hola, Bloomi Bunny. Necesito ayuda o información sobre sus productos o una compra.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/> Escribir por WhatsApp</a></RevealOnScroll>
      <RevealOnScroll as="section" className="contact-channel"><span className="contact-icon"><Mail size={26} aria-hidden="true"/></span><h2>También estamos en tu correo</h2><p>Compártenos tu consulta, una solicitud de atención o los detalles de tu caso.</p><span className="contact-detail">{legalProfile.email}</span><a className="contact-secondary" href={emailHref}><Mail size={18} aria-hidden="true"/> Enviar un correo</a></RevealOnScroll>
    </section>

    <RevealOnScroll as="section" className="contact-help"><span className="eyebrow">¿POR DÓNDE EMPEZAMOS?</span><h2>Cuéntanos qué necesitas.</h2><div className="contact-topics">{help.map(topic => <a key={topic.title} href={whatsappUrl(topic.message)} target="_blank" rel="noopener noreferrer"><strong>{topic.title}</strong><span>{topic.text}</span><span className="contact-topic-action">Consultar por WhatsApp</span></a>)}</div><p className="contact-help-note">Si ya hiciste una compra, incluye la referencia o el soporte disponible y cuéntanos qué ocurrió. No compartas contraseñas ni códigos de verificación.</p></RevealOnScroll>

    <RevealOnScroll as="section" className="contact-social"><div><span className="eyebrow">SIGAMOS CERCA</span><h2>Un poquito más del universo Bloomi.</h2><p>Encuentra nuestras novedades y colecciones en las redes oficiales.</p></div><div className="contact-social-links"><a href={legalProfile.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={24} aria-hidden="true"/><span><strong>Instagram</strong><span>{instagram}</span></span></a><a href={legalProfile.tiktok} target="_blank" rel="noopener noreferrer"><Music2 size={24} aria-hidden="true"/><span><strong>TikTok</strong><span>{tiktok}</span></span></a></div></RevealOnScroll>

    <RevealOnScroll as="section" className="contact-questions"><h2>Antes de escribirnos</h2><details><summary>¿Puedo consultar una talla o un tono antes de comprar?</summary><p>Claro. Cuéntanos qué referencia te interesa y qué necesitas saber sobre talla, medidas, material, presentación o tono. Confirmamos la información disponible antes de acordar tu compra.</p></details><details><summary>¿Cómo reviso un cambio, una garantía o una devolución?</summary><p>Escríbenos por WhatsApp o correo con la referencia y lo ocurrido. Puedes revisar las <Link to="/politicas/devoluciones">condiciones de cambios, garantías y devoluciones</Link> o la información de <Link to="/politicas/atencion">atención y reclamaciones</Link>.</p></details><details><summary>¿Tienen un punto de atención físico?</summary><p>Somos un emprendimiento de atención virtual desde {legalProfile.city}. Los detalles de entrega que correspondan a tu compra se confirman directamente por nuestros canales oficiales.</p></details></RevealOnScroll>
    <p className="contact-closing">Gracias por ser parte de Bloomi Bunny. <span>Florece a tu manera ♡</span></p>
  </main>;
}
