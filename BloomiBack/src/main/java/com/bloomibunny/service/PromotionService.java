package com.bloomibunny.service;

import com.bloomibunny.dto.ProductDtos.ProductResponse;
import com.bloomibunny.dto.PromotionDtos.ProductVersion;
import com.bloomibunny.entity.Product;
import com.bloomibunny.exception.*;
import com.bloomibunny.repository.ProductRepository;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;

@Service
public class PromotionService {
 private final ProductRepository products;
 private final ProductService catalog;
 private final JdbcTemplate jdbc;
 public PromotionService(ProductRepository products,ProductService catalog,JdbcTemplate jdbc){this.products=products;this.catalog=catalog;this.jdbc=jdbc;}

 @Transactional public ProductResponse change(Long id,int percent,Long expectedVersion,String actor){
  validatePercent(percent);
  var product=lock(id);
  apply(product,percent,expectedVersion,actor);
  products.flush();
  return catalog.get(id);
 }

 @Transactional public int changeMany(int percent,List<ProductVersion> requested,String actor){
  validatePercent(percent);
  if(requested==null||requested.isEmpty()||requested.size()>500)throw new BusinessException("Selecciona entre 1 y 500 productos.");
  var expected=new LinkedHashMap<Long,Long>();
  for(var item:requested)if(expected.putIfAbsent(item.productId(),item.expectedVersion())!=null)throw new BusinessException("La selección contiene productos repetidos.");
  var locked=new HashMap<Long,Product>();
  expected.keySet().stream().sorted().forEach(id->locked.put(id,lock(id)));
  for(var entry:expected.entrySet())apply(locked.get(entry.getKey()),percent,entry.getValue(),actor);
  products.flush();
  return expected.size();
 }

 private Product lock(Long id){return products.lockById(id).filter(x->!x.isDeleted()).orElseThrow(()->new ResourceNotFoundException("Producto no encontrado"));}

 private void apply(Product product,int percent,Long expectedVersion,String actor){
  if(expectedVersion==null||expectedVersion!=product.getVersion())throw new ObjectOptimisticLockingFailureException(Product.class,product.getId());
  if(percent>0&&(!product.isActive()||product.isProvisionalData()||product.getSalePrice().signum()<=0))throw new BusinessException("Selecciona productos publicados, con datos confirmados y precio mayor que cero.");
  if(percent>0&&PromotionPricing.price(product.getSalePrice(),percent).signum()==0)throw new BusinessException("El descuento dejaría algún precio en cero. Reduce el porcentaje.");
  if(product.getDiscountPercent()!=percent){
   jdbc.update("insert into product_promotion_event(product_id,previous_percent,new_percent,base_price,recorded_by,created_at) values (?,?,?,?,?,CURRENT_TIMESTAMP)",product.getId(),product.getDiscountPercent(),percent,product.getSalePrice(),actor);
   product.setDiscountPercent(percent);
  }
 }

 private void validatePercent(int percent){if(percent<0||percent>99)throw new BusinessException("El descuento debe ser un porcentaje entero entre 1 y 99; usa 0 para retirarlo.");}
}
