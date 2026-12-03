import { ShoppingBag, Plus, UserRound, LogOut, Minus, Trash2, Heart, Shield } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useStoreProducts, useStoreProduct, useFavorites, validProductId, useStoreCategories } from '../hooks/useApi';
import ProductDetails from '../components/store/ProductDetails';
import { LegalPage, StoreFooter } from '../components/store/LegalPages';
import ContactPage from '../components/store/ContactPage';
import { buildCatalog, productImage, filterCatalog, catalogSort, DEFAULT_CATALOG_SORT } from '../services/catalog';
import type { StoreProduct } from '../types';
import ProductCard from '../components/store/ProductCard';
import ProductRecommendations from '../components/store/ProductRecommendations';
import CatalogFilters from '../components/store/CatalogFilters';
import StoreHeader from '../components/store/StoreHeader';
import { useStoreHeader } from '../hooks/useStoreHeader';
import CartDialog from '../components/store/CartDialog';
import ProductPhoto from '../components/store/ProductPhoto';
import StoreHero from '../components/store/StoreHero';
import WhatsAppCheckout from '../components/store/WhatsAppCheckout';
import IntroSplash from '../components/store/IntroSplash';
import RevealOnScroll from '../components/store/RevealOnScroll';
import { useAuth } from '../contexts/AuthContext';
import { readCart, changeQuantity, cartLines } from '../services/cart';

export default function StorePage() {
  const { session } = useAuth();
  return <><IntroSplash/><Storefront key={session?.username ?? 'guest'} cartKey={`bloomi.cart.${session?.username ? `user:${session.username}` : 'guest'}`}/></>;
}

function Storefront({ cartKey }: { cartKey: string }) {
  const { storeRef, headerRef, heroMarkerRef, hasHero, transparent } = useStoreHeader();
  const { session, logout } = useAuth();
  const { id: productId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const storeCategories = useStoreCategories();
  const categoryId = searchParams.get('categoryId');
  const category = categoryId ? storeCategories.data?.find(c => String(c.id) === categoryId)?.name ?? (storeCategories.isLoading ? 'Cargando categoría…' : 'Categoría no disponible') : searchParams.get('category') ?? '';
  const requestedSort = searchParams.get('sort');
  const sort = catalogSort(requestedSort);
  const updateFilter = (key: 'q' | 'category' | 'sort', value: string) => setSearchParams(current => {
    const next = new URLSearchParams(current);
    if (key === 'category') {
      next.delete('categoryId'); next.delete('category');
      const selected = storeCategories.data?.find(c => c.name === value);
      if (selected) next.set('categoryId', String(selected.id)); else if (value) next.set('category', value);
      return next;
    }
    if (!value || (key === 'sort' && value === DEFAULT_CATALOG_SORT)) next.delete(key); else next.set(key, value);
    return next;
  }, { replace: true, preventScrollReset: true });
  const resetFilters = () => setSearchParams(current => {
    const next = new URLSearchParams(current);
    ['q', 'category', 'categoryId', 'sort'].forEach(key => next.delete(key));
    return next;
  }, { replace: true, preventScrollReset: true });
  const favoritesPage = location.pathname === '/favoritos';
  const favorites = useFavorites(session?.username);
  const favoriteIds = new Set(favorites.data?.map(product => product.id));
  const requestLogin = () => toast.info('Inicia sesión para guardar tus favoritos', { action: { label: 'Ingresar', onClick: () => navigate('/login') } });
  const toggleFavorite = (id: number) => {
    if (!session) { requestLogin(); return; }
    if (favorites.isLoading || favorites.isError || favorites.change.isPending) return;
    const saved = favoriteIds.has(id);
    favorites.change.mutate({ id, saved }, {
      onSuccess: () => toast.success(saved ? 'Producto quitado de favoritos' : 'Producto guardado en favoritos'),
      onError: (error: any) => toast.error(error?.message || 'No pudimos actualizar tus favoritos. Inténtalo de nuevo.'),
    });
  };
  const favoriteDisabled = !!session && (favorites.isLoading || favorites.isError || favorites.change.isPending);
  const contactPage = location.pathname === '/contactanos';
  const informationalPage = contactPage || location.pathname === '/nosotros' || location.pathname.startsWith('/politicas/');
  const catalogPage = !informationalPage && !productId;
  const clearRefinements = () => setSearchParams(current => {
    const next = new URLSearchParams(current); next.delete('category'); next.delete('categoryId'); next.delete('sort'); return next;
  }, { replace: true, preventScrollReset: true });
  const searchCatalog = (value: string) => {
    const params = catalogPage ? new URLSearchParams(location.search) : new URLSearchParams();
    if (value) params.set('q', value); else params.delete('q');
    navigate({ pathname: catalogPage ? location.pathname : '/', search: params.toString(), hash: '#catalogo' }, { preventScrollReset: true });
    if (catalogPage) document.getElementById('catalogo')?.scrollIntoView();
  };
  const detail = useStoreProduct(productId);
  const [selectedVariant, setSelectedVariant] = useState<{ routeId?: string; id: number }>();
  const purchaseProduct = selectedVariant?.routeId === productId ? detail.data?.variants?.find(variant => variant.id === selectedVariant?.id) ?? detail.data : detail.data;
  const storeProducts = useStoreProducts();
  const { data = [], isLoading, isError } = storeProducts;
  const [cart, setCart] = useState(() => {
    try { return readCart(localStorage.getItem(cartKey)); } catch { return []; }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const cartTrigger = useRef<HTMLElement | null>(null);
  const openCart = (trigger: HTMLElement) => { cartTrigger.current = trigger; void storeProducts.refetch(); setCartOpen(true); };
  useEffect(() => { try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch { /* Shopping remains available without local storage. */ } }, [cart, cartKey]);
  const fullCatalog = favoritesPage ? buildCatalog(session ? favorites.data ?? [] : [], true, false) : buildCatalog(data, true);
  const categories = [...new Set(fullCatalog.flatMap(entry => entry.variants.map(variant => variant.category)))].sort((a, b) => a.localeCompare(b, 'es'));
  const catalog = filterCatalog(fullCatalog, query, category, sort);
  const catalogLoading = favoritesPage ? !!session && favorites.isLoading : isLoading;
  const catalogError = favoritesPage ? !!session && favorites.isError : isError;
  const filtersActive = !!(query.trim() || category);
  const catalogBackTo = `${location.pathname}${location.search}#catalogo`;
  const detailProducts = detail.data && !detail.isError ? [detail.data, ...(detail.data.variants ?? [])] : [];
  const cartProducts = cartOpen ? data : [...detailProducts, ...data.filter(product => !detailProducts.some(current => current.id === product.id) && !(detail.isError && (detail.error as any)?.code === 'NOT_FOUND' && product.id === Number(productId)))];
  const lines = cartLines(cart, cartProducts);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + line.product.salePrice * line.quantity, 0);
  const currency = (value: number) => `${value.toLocaleString('es-CO')} COP`;
  const addProduct = (product: StoreProduct) => {
    setCart(current => changeQuantity(current, product, (current.find(item => item.productId === product.id)?.quantity ?? 0) + 1));
    toast.success('Producto agregado al carrito', { description: product.shade ? `${product.name} · ${product.shade}` : product.name });
  };
  useEffect(() => {
    if (productId) window.scrollTo(0, 0);
    else if (location.hash === '#catalogo') document.getElementById('catalogo')?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [productId, location.hash, location.pathname]);
  useEffect(() => {
    // Banners can arrive after an initial /#catalogo navigation.
    if (hasHero && location.hash === '#catalogo') document.getElementById('catalogo')?.scrollIntoView();
  }, [hasHero, location.hash]);

  return <div className="store" ref={storeRef}>
    <StoreHeader headerRef={headerRef} transparent={transparent && location.pathname === '/'} query={query} onQueryChange={catalogPage ? value => updateFilter('q', value) : undefined} onSearch={searchCatalog}>
        {session ? <><span className="store-username">Hola, {session.username}</span>{session.role === 'ADMIN' && <Link to="/admin" aria-label="Administración"><Shield/><span className="admin-link-label">Administración</span></Link>}<button onClick={logout} aria-label="Cerrar sesión"><LogOut/></button></> : <Link to="/login" aria-label="Iniciar sesión"><UserRound/></Link>}
        <button className="favorites-header" onClick={() => session ? navigate('/favoritos') : requestLogin()} aria-label={`Favoritos${session ? `: ${favorites.data?.length ?? 0} productos` : ', inicia sesión'}`} title="Favoritos"><Heart/>{session && <b>{favorites.data?.length ?? 0}</b>}</button>
        <button onClick={event => openCart(event.currentTarget)} aria-label={`Carrito con ${count} productos`}><ShoppingBag/><b>{count}</b></button>
    </StoreHeader>
    {contactPage ? <ContactPage/> : informationalPage ? <LegalPage/> : productId ? <ProductDetails key={productId} backTo={location.state?.catalogBackTo ?? '/#catalogo'} product={purchaseProduct} variants={detail.data?.variants} onSelectVariant={id => setSelectedVariant({routeId: productId, id})} loading={detail.isLoading} error={detail.error} validId={validProductId(productId)} favorite={favoriteIds.has(purchaseProduct?.id ?? Number(productId))} favoriteDisabled={favoriteDisabled} onFavorite={() => toggleFavorite(purchaseProduct?.id ?? Number(productId))} cartQuantity={purchaseProduct ? Math.min(cart.find(item => item.productId === purchaseProduct.id)?.quantity ?? 0, purchaseProduct.stock) : 0} onRetry={() => detail.refetch()} onOpenCart={openCart} onAdd={quantity => {
      if (!purchaseProduct || detail.isError) return;
      const product = purchaseProduct;
      setCart(current => changeQuantity(current, product, (current.find(item => item.productId === product.id)?.quantity ?? 0) + quantity));
      toast.success('Producto agregado al carrito', {description: product.shade ? `${product.name} · ${product.shade}` : product.name});
    }} recommendations={purchaseProduct && !detail.isError && !isError ? <ProductRecommendations key={purchaseProduct.id} current={purchaseProduct} products={data} cart={cart} backTo={location.state?.catalogBackTo ?? '/#catalogo'} onAdd={addProduct}/> : undefined}/> : <>
    {!favoritesPage && <StoreHero headerMarkerRef={heroMarkerRef}/>}
    <main id="catalogo" className="store-catalog">
      <RevealOnScroll className={`store-section-title${favoritesPage ? '' : ' catalog-welcome'}`}><div>{favoritesPage && <span className="eyebrow">TU COLECCIÓN</span>}<h2>{favoritesPage ? 'Mis favoritos' : '¡Bienvenid@ a nuestro catálogo! ♡'}</h2></div></RevealOnScroll>
      {(!favoritesPage || session) && <CatalogFilters key={location.pathname} category={category} sort={sort} categories={categories} onChange={updateFilter} onReset={clearRefinements}/>}
      {favoritesPage && !session ? <p className="state">Inicia sesión para guardar y consultar tus favoritos. <Link to="/login">Ingresar</Link></p> : <>
        {catalogLoading && <p className="catalog-notice" role="status">{favoritesPage ? 'Cargando favoritos…' : 'Consultando precios y disponibilidad…'}</p>}
        {catalogError && <p className="catalog-notice catalog-error" role="alert">No pudimos actualizar {favoritesPage ? 'tus favoritos' : 'los productos'}. Revisa tu conexión y vuelve a intentarlo. <button type="button" onClick={() => favoritesPage ? favorites.refetch() : storeProducts.refetch()}>Reintentar</button></p>}
        {!catalogLoading && !catalogError && catalog.length === 0 && (filtersActive ? <div className="catalog-empty"><SearchEmpty/><h3>No encontramos coincidencias</h3><p>Prueba con otro nombre o categoría.</p><button type="button" className="primary" onClick={resetFilters}>Ver {favoritesPage ? 'todos mis favoritos' : 'todos los productos'}</button></div> : <p className="state">{favoritesPage ? 'Aún no tienes favoritos. Pulsa el corazón de los productos que te gusten.' : 'Pronto encontrarás nuevos productos aquí.'}</p>)}
      </>}
      {session && favorites.isError && !favoritesPage && <p role="alert" className="catalog-notice">No pudimos consultar tus favoritos. <button onClick={() => favorites.refetch()}>Reintentar</button></p>}
      <div className="product-grid">
        {catalog.map(entry => <ProductCard reveal key={entry.key} entry={entry} backTo={catalogBackTo} cartQuantity={cart.find(item => item.productId === entry.product!.id)?.quantity ?? 0} onAdd={addProduct} individualTone={favoritesPage} favorite={favoriteIds.has(entry.product!.id)} favoriteDisabled={favoriteDisabled} onFavorite={() => toggleFavorite(entry.product!.id)}/>)}
      </div>
    </main>
    </>}
    <StoreFooter/>
    {cartOpen && <CartDialog onClose={() => setCartOpen(false)} returnFocusTo={cartTrigger.current}>
        {isLoading ? <p role="status">Consultando tu carrito…</p> : isError ? <p role="alert">No pudimos confirmar los precios y existencias. <button type="button" onClick={() => storeProducts.refetch()}>Reintentar</button></p> : <>
          {lines.length === 0 && <p className="cart-empty">Tu carrito está vacío. Explora la colección y agrega tus favoritos.</p>}
          {cart.length > lines.length && <p className="catalog-notice">Algunos productos ya no están disponibles y no se incluyen en el total.</p>}
          <div className="cart-items">{lines.map(({ product, quantity }) => <article className="cart-item" key={product.id}>
            <div className="cart-photo"><ProductPhoto src={productImage(product)} name={product.name} compact/></div>
            <div><h3><Link to={`/producto/${product.id}`} onClick={() => { setSelectedVariant({routeId: String(product.id), id: product.id}); setCartOpen(false); }}>{product.name}</Link></h3>{product.shade && <p className="cart-tone">{product.shade}</p>}<p>{currency(product.salePrice)}</p><div className="cart-quantity">
              <button aria-label={`Reducir cantidad de ${product.name}`} onClick={() => setCart(current => changeQuantity(current, product, quantity - 1))}><Minus size={14}/></button>
              <span aria-label={`Cantidad de ${product.name}${product.shade ? `, ${product.shade}` : ''}`} aria-live="polite">{quantity}</span>
              <button aria-label={`Aumentar cantidad de ${product.name}`} disabled={quantity >= product.stock} onClick={() => setCart(current => changeQuantity(current, product, quantity + 1))}><Plus size={14}/></button>
              <button aria-label={`Eliminar ${product.name}`} onClick={() => setCart(current => current.filter(item => item.productId !== product.id))}><Trash2 size={16}/></button>
            </div></div>
            <strong>{currency(product.salePrice * quantity)}</strong>
          </article>)}</div>
          <div className="cart-total"><span>Total de productos</span><strong>{currency(total)}</strong></div>
        </>}
        <WhatsAppCheckout cart={cart} products={data} checking={isLoading || storeProducts.isFetching} failed={isError} onRemove={id => setCart(current => current.filter(item => item.productId !== id))} onRefresh={() => { void storeProducts.refetch(); }}/>
        {cart.length > 0 && <button className="cart-clear" onClick={() => { setCart([]); toast.info('Carrito vaciado'); }}>Vaciar carrito</button>}
        <button className="primary" onClick={() => setCartOpen(false)}>Seguir explorando</button>
    </CartDialog>}
  </div>;
}

function SearchEmpty() { return <span className="catalog-empty-icon" aria-hidden="true">✦</span>; }
