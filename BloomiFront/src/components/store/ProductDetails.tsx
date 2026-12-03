import PromotionLabel from './PromotionLabel';
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Heart, MessageCircle } from 'lucide-react';
import ProductGallery from './ProductGallery';
import RevealOnScroll from './RevealOnScroll';
import type { StoreProduct } from '../../types';
import { whatsappUrl } from '../../data/legal';

export default function ProductDetails({ product, variants = [], onSelectVariant, loading, error, validId, cartQuantity, onAdd, onOpenCart, onRetry, favorite, favoriteDisabled, onFavorite, backTo = '/#catalogo', recommendations }: {
  recommendations?: ReactNode;
  backTo?: string;
  variants?: StoreProduct[]; onSelectVariant: (id: number) => void;
  favorite: boolean; favoriteDisabled: boolean; onFavorite: () => void;
  product?: StoreProduct; loading: boolean; error: any; validId: boolean; cartQuantity: number;
  onAdd: (quantity: number) => void; onOpenCart: (trigger: HTMLButtonElement) => void; onRetry: () => void;
}) {
  const [quantity, setQuantity] = useState(1);
  useEffect(() => { setQuantity(1); }, [product?.id]);
  useEffect(() => { document.title = product && !error ? `${product.name} · Bloomi Bunny` : 'Producto · Bloomi Bunny'; return () => { document.title = 'Bloomi Bunny'; }; }, [product?.name, error]);
  if (loading) return <main className="product-detail"><p className="state" role="status">Cargando producto…</p></main>;
  if (!validId || error || !product) {
    const missing = !validId || error?.code === 'NOT_FOUND';
    return <main className="product-detail"><div className="detail-unavailable"><h1>{missing ? 'Producto no disponible' : 'No pudimos cargar el producto'}</h1><p>{missing ? 'Este producto no existe o ya no está publicado en la tienda.' : 'Revisa tu conexión y vuelve a intentarlo.'}</p><Link className="primary" to="/">Volver a la tienda</Link>{!missing && <button className="detail-secondary" onClick={onRetry}>Reintentar</button>}</div></main>;
  }
  const available = Math.max(0, product.stock - cartQuantity);
  const selected = Math.min(quantity, Math.max(1, available));
  return <main className="product-detail">
    <nav className="detail-breadcrumb" aria-label="Ubicación"><Link to={backTo}><ArrowLeft size={15}/> Volver al catálogo</Link><span>/</span><span>{product.category}</span></nav>
    <section className="detail-panel" aria-labelledby="product-title">
      <div className="detail-gallery"><ProductGallery key={product.id} product={product}/></div>
      <div className="detail-purchase">
        <header className="detail-intro">
          <h1 id="product-title">{product.name}</h1>
          {product.presentation && <p className="detail-presentation">{product.presentation}</p>}
          <button className="detail-secondary detail-favorite" aria-pressed={favorite} disabled={favoriteDisabled} onClick={onFavorite}><Heart size={18} fill={favorite ? 'currentColor' : 'none'}/>{favorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}</button>
        </header>
        <div className="detail-price-block">
          <div><PromotionLabel product={product}/><p className="detail-price">{product.salePrice.toLocaleString('es-CO')} <span>COP</span></p></div>
          <span className={`detail-stock ${product.stock > 0 ? '' : 'sold-out'}`}>{product.stock > 0 ? 'Disponible' : 'Agotado'}</span>
        </div>
        {variants.length > 0 && <fieldset className="detail-tones"><legend>Elige la tonalidad</legend><div>{variants.map(variant => <button type="button" key={variant.id} aria-pressed={variant.id === product.id} onClick={() => onSelectVariant(variant.id)}>{variant.shade || 'Tono sin nombre'}{variant.stock === 0 && <small>Agotado</small>}</button>)}</div><p>Cada tonalidad tiene su propio stock.</p></fieldset>}
        <dl className="detail-features">
          {product.brand && <div><dt>Marca</dt><dd>{product.brand}</dd></div>}
          {product.shade && <div><dt>Tono</dt><dd>{product.shade}</dd></div>}
          <div><dt>Categoría</dt><dd>{product.category}</dd></div>
        </dl>
        <div className="detail-actions">
          {cartQuantity > 0 && <p className="detail-cart-count" role="status">Ya tienes {cartQuantity} {cartQuantity === 1 ? 'unidad' : 'unidades'} en tu carrito.</p>}
          <div className="detail-buy-row">
            {product.stock > 0 && <div className="detail-quantity"><span>Cantidad</span><div><button aria-label="Reducir cantidad" disabled={selected <= 1 || available === 0} onClick={() => setQuantity(selected - 1)}><Minus size={16}/></button><output aria-label="Cantidad seleccionada">{selected}</output><button aria-label="Aumentar cantidad" disabled={selected >= available} onClick={() => setQuantity(selected + 1)}><Plus size={16}/></button></div></div>}
            <button className="primary detail-add" disabled={available === 0} onClick={() => onAdd(selected)}><ShoppingBag size={18}/>{product.stock === 0 ? 'Sin stock' : available === 0 ? 'Máximo disponible en el carrito' : 'Agregar al carrito'}</button>
          </div>
          <button className="detail-secondary detail-view-cart" onClick={event => onOpenCart(event.currentTarget)}>Ver carrito <ArrowRight size={16}/></button>
        </div>
      </div>
    </section>
    <RevealOnScroll as="section" className="detail-description" aria-labelledby="product-description-title"><h2 id="product-description-title">Descripción del producto</h2><div className="detail-description-content">{(product.description?.trim() || 'La descripción de este producto estará disponible pronto.').split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}<a className="detail-question" href={whatsappUrl(`Hola, Bloomi Bunny. Quisiera más información sobre ${product.name}${product.shade ? `, ${product.shade}` : ''}${product.presentation ? ` (${product.presentation})` : ''}.`)} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} aria-hidden="true"/><span>¿Tienes dudas sobre este producto? <strong>Escríbenos</strong></span><ArrowRight size={16} aria-hidden="true"/></a></div></RevealOnScroll>
    {recommendations}
  </main>;
}
