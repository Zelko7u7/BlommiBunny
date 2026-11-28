package com.bloomibunny.service.impl;
import com.bloomibunny.dto.ProductDtos.*;
import com.bloomibunny.entity.*;
import com.bloomibunny.exception.*;
import com.bloomibunny.repository.*;
import com.bloomibunny.service.ProductService;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
@Service @Transactional
public class ProductServiceImpl implements ProductService {
 private final ProductRepository products;private final CategoryRepository categories;private final BrandRepository brands;private final SupplierRepository suppliers;private final InventoryMovementRepository movements;
 private final com.bloomibunny.service.InventoryLotService lots;
 public ProductServiceImpl(ProductRepository p,CategoryRepository c,BrandRepository b,SupplierRepository s,InventoryMovementRepository m,com.bloomibunny.service.InventoryLotService lots){products=p;categories=c;brands=b;suppliers=s;movements=m;this.lots=lots;}
 private PageRequest pageable(int page,int size,String sort){
  var field=sort==null?"name":sort;
  if(page<0||size<1||size>100)throw new BusinessException("Paginación inválida: usa entre 1 y 100 registros.");
  if(!java.util.Set.of("name","code","stock","salePrice","purchasePrice","createdAt","id").contains(field))throw new BusinessException("Orden de productos inválido.");
  return PageRequest.of(page,size,"id".equals(field)?Sort.by(field):Sort.by(field).and(Sort.by("id")));
 }
 @Transactional(readOnly=true) public Page<ProductResponse> publicList(String q,int page,int size){return products.publicSearch(q==null?"":q.trim(),pageable(page,size,"name")).map(this::map);}
 @Transactional(readOnly=true) public Page<ProductResponse> list(String q,int page,int size,String sort){var pageable=pageable(page,size,sort);return(q==null||q.isBlank()?products.findByDeletedFalse(pageable):products.search(q.trim(),pageable)).map(this::map);}
 @Transactional(readOnly=true) public Page<ProductResponse> listByStock(String q,int page,int size,String sort,String stock){
  validateStockFilter(stock);if("all".equals(stock))return list(q,page,size,sort);
  if(page<0||size<1)throw new BusinessException("Paginación inválida.");
  return products.searchByStock(q==null?"":q.trim(),stock,pageable(page,size,sort)).map(this::map);
 }
 @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ) public com.bloomibunny.dto.InventorySummary summaryByStock(String q,String stock){
  validateStockFilter(stock);if("all".equals(stock))return summary(q);
  return summarize(products.searchByStock(q==null?"":q.trim(),stock,Pageable.unpaged()).getContent());
 }
 private void validateStockFilter(String stock){if(!java.util.Set.of("all","low","out").contains(stock==null?"":stock))throw new BusinessException("Filtro de existencias inválido.");}
 @Transactional(readOnly=true) public java.util.List<ProductResponse> variants(String group){return products.findByVariantGroupAndActiveTrueAndDeletedFalseOrderByShadeAsc(group).stream().filter(p->!p.isProvisionalData()).map(this::map).toList();}
 @Transactional(readOnly=true) public ProductResponse get(Long id){return map(find(id));}
 @Transactional(readOnly=true,isolation=org.springframework.transaction.annotation.Isolation.REPEATABLE_READ)
 public com.bloomibunny.dto.InventorySummary summary(String q){
  // Read all matching inventory, including disabled products; never limit totals to a page.
  var inventory=(q==null||q.isBlank()?products.findByDeletedFalse(Pageable.unpaged()):products.search(q,Pageable.unpaged())).getContent();
  return summarize(inventory);
 }
 private com.bloomibunny.dto.InventorySummary summarize(java.util.List<Product> inventory){
  long units=0,unknownProducts=0,unknownUnits=0,provisionalProducts=0,provisionalUnits=0;
  BigDecimal saleValue=BigDecimal.ZERO,costValue=BigDecimal.ZERO;
  var values=lots.values(inventory);
  for(var p:inventory){
   if(p.isProvisionalData()){provisionalProducts++;provisionalUnits+=p.getStock();continue;}
   units+=p.getStock();
   var stock=BigDecimal.valueOf(p.getStock());
   saleValue=saleValue.add(p.getSalePrice().multiply(stock));
   var value=values.get(p.getId());costValue=costValue.add(value.knownCost());
   if(value.unknownUnits()>0){unknownProducts++;unknownUnits+=value.unknownUnits();}
  }
  return new com.bloomibunny.dto.InventorySummary(inventory.size(),units,saleValue,costValue,unknownProducts,unknownUnits,provisionalProducts,provisionalUnits);
 }
 public ProductResponse create(ProductRequest r){if(products.existsByCode(r.code().trim()))throw new BusinessException("Ya existe un producto con ese código. Usa un código diferente.");var p=new Product();apply(p,r);var saved=products.save(p);lots.ensure(saved);movement(saved,MovementType.ADJUSTMENT_IN,saved.getStock(),"Inventario inicial");return map(saved);}
 public ProductResponse update(Long id,ProductRequest r){var p=locked(id);if(r.expectedVersion()==null)throw new BusinessException("Recarga el producto antes de editarlo: falta su versión actual.");if(r.expectedVersion()!=p.getVersion())throw new org.springframework.orm.ObjectOptimisticLockingFailureException(Product.class,id);if(products.existsByCodeAndIdNot(r.code().trim(),id))throw new BusinessException("Ya existe otro producto con ese código. Usa un código diferente.");int old=p.getStock();lots.adjustment(p,r.stock()-old,r.costConfirmed()==null?p.isCostConfirmed()?r.purchasePrice():null:r.costConfirmed()?r.purchasePrice():null);apply(p,r);var saved=products.saveAndFlush(p);int delta=saved.getStock()-old;if(delta!=0)movement(saved,delta>0?MovementType.ADJUSTMENT_IN:MovementType.ADJUSTMENT_OUT,Math.abs(delta),"Actualización de producto");return map(saved);}
 public ProductResponse adjust(Long id,StockAdjustment r){var p=products.lockById(id).filter(product->!product.isDeleted()).orElseThrow(()->new ResourceNotFoundException("Producto no encontrado"));if(r.quantity()==null||r.quantity()==0)throw new BusinessException("Indica un ajuste distinto de cero.");long value=(long)p.getStock()+r.quantity();if(value<0||value>Integer.MAX_VALUE)throw new BusinessException("El ajuste dejaría el stock fuera del rango permitido.");lots.adjustment(p,r.quantity(),p.isCostConfirmed()?p.getPurchasePrice():null);p.setStock((int)value);products.saveAndFlush(p);movement(p,r.quantity()>0?MovementType.ADJUSTMENT_IN:MovementType.ADJUSTMENT_OUT,Math.abs(r.quantity()),r.reason());return map(p);}
 public ProductResponse setActive(Long id,boolean active){var p=find(id);p.setActive(active);var saved=products.saveAndFlush(p);return map(saved);}
 public void delete(Long id){var p=find(id);p.setDeleted(true);p.setActive(false);products.save(p);}
 private Product locked(Long id){return products.lockById(id).filter(p->!p.isDeleted()).orElseThrow(()->new ResourceNotFoundException("Producto no encontrado"));}
 private Product find(Long id){return products.findById(id).filter(p->!p.isDeleted()).orElseThrow(()->new ResourceNotFoundException("Producto "+id+" no encontrado"));}
 private void apply(Product p,ProductRequest r){p.setName(r.name().trim());p.setCode(r.code().trim());p.setCategory(categories.findById(r.categoryId()).orElseThrow(()->new ResourceNotFoundException("Categoría no encontrada")));p.setBrand(r.brandId()==null?null:brands.findById(r.brandId()).orElseThrow(()->new ResourceNotFoundException("Marca no encontrada")));p.setSupplier(r.supplierId()==null?null:suppliers.findById(r.supplierId()).orElseThrow(()->new ResourceNotFoundException("Proveedor no encontrado")));p.setDescription(r.description());p.setShade(r.shade());p.setVariantGroup(r.variantGroup()==null||r.variantGroup().isBlank()?null:r.variantGroup().trim());p.setPresentation(r.presentation());p.setPurchasePrice(r.purchasePrice());p.setSalePrice(r.salePrice());p.setStock(r.stock());p.setMinimumStock(r.minimumStock());p.setEntryDate(r.entryDate());p.setActive(r.active()==null||r.active());p.setImageUrl(r.imageUrl());var gallery=com.bloomibunny.service.ProductMedia.normalize(r.galleryImages(),r.imageUrl());if(gallery!=null){p.getGalleryImages().clear();p.getGalleryImages().addAll(gallery);}else p.getGalleryImages().removeIf(url->url.equals(r.imageUrl()));if(r.provisionalData()!=null)p.setProvisionalData(r.provisionalData());if(r.costConfirmed()!=null)p.setCostConfirmed(r.costConfirmed());}
 private void movement(Product p,MovementType t,int q,String ref){var m=new InventoryMovement();m.setProduct(p);m.setType(t);m.setQuantity(q);m.setResultingStock(p.getStock());m.setReference(ref);movements.save(m);}
 private ProductResponse map(Product p){BigDecimal profit=p.isCostConfirmed()&&!p.isProvisionalData()?p.getSalePrice().subtract(p.getPurchasePrice()):null;String status=p.getStock()==0?"OUT":p.getStock()<=p.getMinimumStock()?"LOW":"OK";return new ProductResponse(p.getId(),p.getName(),p.getCode(),p.getCategory().getId(),p.getCategory().getName(),p.getBrand()==null?null:p.getBrand().getId(),p.getBrand()==null?null:p.getBrand().getName(),p.getSupplier()==null?null:p.getSupplier().getId(),p.getSupplier()==null?null:p.getSupplier().getName(),p.getDescription(),p.getShade(),p.getPresentation(),p.getPurchasePrice(),p.getSalePrice(),profit,p.getStock(),p.getMinimumStock(),p.getEntryDate(),p.isActive(),p.getImageUrl(),status,p.isProvisionalData(),p.isCostConfirmed(),p.getVersion(),p.getVariantGroup(),java.util.List.copyOf(p.getGalleryImages()),p.getCreatedAt(),p.getDiscountPercent(),p.getEffectivePrice());}
}
