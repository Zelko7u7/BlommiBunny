import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Gift, Instagram, MapPin, MessageCircle, Music2, Shirt, Sparkles } from 'lucide-react';
import { legalPolicies, legalProfile, legalSources, storeStory, whatsappUrl } from '../../data/legal';
import BrandLogo from '../common/BrandLogo';
import RevealOnScroll from './RevealOnScroll';

export function SocialLinks() {
  return <div className="store-social-links"><a href={whatsappUrl('Hola, Bloomi Bunny. Quisiera información sobre sus productos.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/> WhatsApp</a><a href={legalProfile.instagram} target="_blank" rel="noopener noreferrer"><Instagram size={18}/> Instagram</a><a href={legalProfile.tiktok} target="_blank" rel="noopener noreferrer"><Music2 size={18}/> TikTok</a></div>;
}
export function PolicyLinks() {
  return <RevealOnScroll className="about-policy-links">{legalPolicies.map(policy => <Link key={policy.slug} to={`/politicas/${policy.slug}`}><strong>{policy.title}</strong><span>{policy.summary}</span><ArrowUpRight size={18}/></Link>)}</RevealOnScroll>;
}
export function StoreFooter() {
  return <footer className="store-footer"><div className="store-footer-content"><div><Link className="footer-brand" to="/" aria-label="Bloomi Bunny, inicio"><BrandLogo loading="lazy"/></Link><p>Maquillaje, prendas y detalles con personalidad.</p><p>Emprendimiento virtual · {legalProfile.city}, {legalProfile.country}</p><p><a href={`mailto:${legalProfile.email}`}>{legalProfile.email}</a></p><SocialLinks/></div><nav aria-label="Información de la tienda"><Link to="/nosotros">Nosotros</Link><Link to="/contactanos">Contáctanos</Link>{legalPolicies.map(policy => <Link key={policy.slug} to={`/politicas/${policy.slug}`}>{policy.title}</Link>)}<a href="https://www.sic.gov.co/" target="_blank" rel="noopener noreferrer">Superintendencia de Industria y Comercio</a></nav></div></footer>;
}
function DraftNotice() {
  return legalProfile.finalized ? null : <div className="legal-draft-notice" role="note"><strong>Información comercial en revisión</strong><p>Esta versión informativa sigue en revisión. Las condiciones particulares de pago, entrega y cambios voluntarios se confirman antes de comprar, sin limitar los derechos legales que correspondan.</p></div>;
}
function SellerIdentification() {
  return <RevealOnScroll as="section" className="legal-identification"><h2>Identificación y contacto</h2><dl><dt>Nombre comercial</dt><dd>{legalProfile.brand}</dd>{legalProfile.sellerName && <><dt>Vendedor / responsable de datos</dt><dd>{legalProfile.sellerName}</dd></>}{legalProfile.taxId && <><dt>NIT o identificación</dt><dd>{legalProfile.taxId}</dd></>}<dt>Ubicación</dt><dd>{legalProfile.city}, {legalProfile.country} · atención virtual</dd>{legalProfile.notificationAddress && <><dt>Dirección de notificaciones</dt><dd>{legalProfile.notificationAddress}</dd></>}{legalProfile.email && <><dt>Correo de atención</dt><dd><a href={`mailto:${legalProfile.email}`}>{legalProfile.email}</a></dd></>}<dt>WhatsApp</dt><dd><a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">{legalProfile.whatsappLabel}</a></dd></dl></RevealOnScroll>;
}
function AboutPage() {
  const icons = [Sparkles, Shirt, Gift];
  return <main className="legal-page about-page">
    <RevealOnScroll as="section" className="about-brand-intro">
      <span className="eyebrow">EL UNIVERSO BLOOMI BUNNY</span>
      <h1>{storeStory.title}</h1>
      <p className="legal-intro">{storeStory.intro}</p>
      <p className="about-story">{storeStory.description}</p>
      <p className="about-location"><MapPin size={16} aria-hidden="true"/> Desde {legalProfile.city}, {legalProfile.country}</p>
      <p className="about-signature">Compra · Disfruta · Florece <span>A tu manera ♡</span></p>
      <Link className="about-catalog-link" to="/#catalogo">Explorar la colección</Link>
    </RevealOnScroll>
    <div className="about-universe" aria-label="Nuestras colecciones">{storeStory.collections.map((collection, index) => {
      const Icon = icons[index];
      return <RevealOnScroll as="section" className="about-collection" key={collection.title}><span className="about-collection-icon"><Icon size={26} aria-hidden="true"/></span><h2>{collection.title}</h2><p>{collection.text}</p></RevealOnScroll>;
    })}</div>
    <RevealOnScroll as="section" className="about-shopping"><span className="eyebrow">CERCA DE TI, TAMBIÉN EN LO VIRTUAL</span><h2>De la colección a tus favoritos</h2><ol>
      <li><strong>Descubre lo que va contigo</strong><p>Revisa la referencia, talla, medidas o tono. Si te queda una duda, conversemos antes de elegir.</p></li>
      <li><strong>Prepara tu selección</strong><p>Agrega tus favoritos al carrito y revisa el mensaje de solicitud para enviarlo por WhatsApp.</p></li>
      <li><strong>Confirmemos cada detalle</strong><p>Por el canal oficial acordamos disponibilidad, total, pago y entrega. El carrito no reserva unidades ni realiza cobros.</p></li>
    </ol></RevealOnScroll>
    <RevealOnScroll as="section" className="legal-contact-card about-contact"><div><span className="eyebrow">HABLEMOS DE TU PRÓXIMA ELECCIÓN</span><h2>¿Una talla, un tono o una idea?</h2><p>Te orientamos sobre la colección y atendemos tus consultas o reclamaciones por nuestros canales oficiales.</p><SocialLinks/></div><a className="primary" href={whatsappUrl('Hola, Bloomi Bunny. Quisiera orientación sobre una talla, tono o producto de la colección.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden="true"/> Conversemos por WhatsApp</a></RevealOnScroll>
    <RevealOnScroll as="section" className="about-policy-heading"><span className="eyebrow">ELEGIR CON INFORMACIÓN</span><h2>Todo claro, antes de comprar.</h2><p>Encuentra las condiciones de compra y entrega, los cambios, la garantía y el cuidado de tus datos en un solo lugar.</p></RevealOnScroll>
    <DraftNotice/><PolicyLinks/><SellerIdentification/>
    <p className="legal-authority">Consulta a la <a href="https://www.sic.gov.co/" target="_blank" rel="noopener noreferrer">Superintendencia de Industria y Comercio</a>, autoridad de protección al consumidor y de datos personales en Colombia.</p>
  </main>;
}

export function LegalPage() {
  const { slug } = useParams();
  const policy = legalPolicies.find(policy => policy.slug === slug);
  useEffect(() => { document.title = `${policy?.title ?? 'Nosotros y políticas'} · Bloomi Bunny`; window.scrollTo(0, 0); return () => { document.title = 'Bloomi Bunny'; }; }, [slug]);
  if (slug && !policy) return <main className="legal-page"><h1>Documento no encontrado</h1><Link to="/nosotros">Volver a Nosotros</Link></main>;
  if (!policy) return <AboutPage/>;
  return <main className="legal-page legal-document"><Link className="legal-back" to="/nosotros"><ArrowLeft size={16}/> Nosotros y políticas</Link><span className="eyebrow">INFORMACIÓN DE LA TIENDA</span><h1>{policy.title}</h1><p className="legal-intro">{policy.summary}</p><p className="legal-version">Actualización: {legalProfile.preparedOn} · {legalProfile.effectiveOn ? `Vigencia: ${legalProfile.effectiveOn}` : 'Versión informativa en revisión'}</p><DraftNotice/><nav className="legal-navigation" aria-label="Políticas">{legalPolicies.map(item => <Link key={item.slug} to={`/politicas/${item.slug}`} aria-current={item.slug === slug ? 'page' : undefined}>{item.title}</Link>)}</nav><article>{policy.sections.map(section => <RevealOnScroll as="section" key={section.title}><h2>{section.title}</h2>{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</RevealOnScroll>)}</article>{['privacidad','terminos','atencion'].includes(slug!) && <SellerIdentification/>}{slug === 'envios' && [legalProfile.paymentMethods,legalProfile.shippingCoverage,legalProfile.deliveryTime,legalProfile.shippingCost].some(Boolean) && <RevealOnScroll as="section" className="legal-identification"><h2>Condiciones de compra y entrega</h2><dl>{legalProfile.paymentMethods && <><dt>Medios de pago</dt><dd>{legalProfile.paymentMethods}</dd></>}{legalProfile.shippingCoverage && <><dt>Cobertura de entrega</dt><dd>{legalProfile.shippingCoverage}</dd></>}{legalProfile.deliveryTime && <><dt>Plazo habitual</dt><dd>{legalProfile.deliveryTime}</dd></>}{legalProfile.shippingCost && <><dt>Costo de entrega</dt><dd>{legalProfile.shippingCost}</dd></>}</dl></RevealOnScroll>}<RevealOnScroll as="section" className="legal-contact-card"><h2>{slug === 'privacidad' ? 'Ejercer mis derechos de hábeas data' : '¿Necesitas atención?'}</h2><p>WhatsApp oficial: {legalProfile.whatsappLabel}. Correo: <a href={`mailto:${legalProfile.email}`}>{legalProfile.email}</a>.</p><a className="primary" href={whatsappUrl(slug === 'privacidad' ? 'Hola, Bloomi Bunny. Quiero presentar una solicitud de hábeas data. Nombre o usuario: __. Solicitud (consulta, actualización, corrección, supresión o revocatoria): __.' : 'Hola, Bloomi Bunny. Quiero presentar una solicitud de atención.')} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>{slug === 'privacidad' ? 'Solicitar por WhatsApp' : 'Escribir a la tienda'}</a></RevealOnScroll><details className="legal-sources"><summary>Normativa y privacidad de servicios</summary><ul>{legalSources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a></li>)}</ul></details></main>;
}
