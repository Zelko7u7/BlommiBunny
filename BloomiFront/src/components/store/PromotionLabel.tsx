import type { StoreProduct } from '../../types';
import '../../styles/promotions.css';

export default function PromotionLabel({product}:{product:StoreProduct}) {
 if (!(product.discountPercent && product.originalPrice != null && product.originalPrice > product.salePrice)) return null;
 return <span className="promotion-price"><span className="promotion-badge">−{product.discountPercent}%</span><del aria-label="Precio original">{product.originalPrice.toLocaleString('es-CO')} COP</del></span>;
}
