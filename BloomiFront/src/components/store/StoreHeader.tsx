import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../common/BrandLogo';
import StoreSearch from './StoreSearch';

type Props = {
  headerRef: RefObject<HTMLElement | null>;
  transparent: boolean;
  query: string;
  onQueryChange?: (value: string) => void;
  onSearch: (value: string) => void;
  children: ReactNode;
};

export default function StoreHeader({ headerRef, transparent, query, onQueryChange, onSearch, children }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  useEffect(() => { setMenuOpen(false); }, [location.pathname, location.search, location.hash]);
  useEffect(() => {
    if (!menuOpen) return;
    const outside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const breakpoint = window.matchMedia('(max-width: 899px)');
    const resize = () => { if (!breakpoint.matches) setMenuOpen(false); };
    document.addEventListener('pointerdown', outside);
    breakpoint.addEventListener('change', resize);
    return () => {
      document.removeEventListener('pointerdown', outside);
      breakpoint.removeEventListener('change', resize);
    };
  }, [menuOpen, headerRef]);
  return <header ref={headerRef} className="store-header" data-header-state={transparent ? 'transparent' : 'solid'} data-menu-open={menuOpen} onKeyDown={event => {
    if (event.key === 'Escape' && menuOpen) { event.preventDefault(); setMenuOpen(false); menuButton.current?.focus(); }
  }}>
    <Link to="/" className="store-brand" aria-label="Bloomi Bunny, inicio"><BrandLogo priority/></Link>
    <StoreSearch query={query} onChange={onQueryChange} onSearch={value => { setMenuOpen(false); onSearch(value); }}/>
    <div className="store-actions">{children}</div>
    <button ref={menuButton} type="button" className="store-menu-toggle" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="store-navigation" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X size={22}/> : <Menu size={22}/>}</button>
    <nav id="store-navigation" aria-label="Navegación principal" onClick={() => setMenuOpen(false)}><Link to="/#catalogo">Catálogo</Link><Link to="/nosotros">Nosotros</Link><Link to="/contactanos" aria-current={location.pathname === '/contactanos' ? 'page' : undefined}>Contáctanos</Link></nav>
  </header>;
}
