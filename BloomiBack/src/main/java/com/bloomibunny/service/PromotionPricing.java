package com.bloomibunny.service;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class PromotionPricing {
 private PromotionPricing(){}
 public static BigDecimal price(BigDecimal base,int percent){
  if(base==null||base.signum()<0||percent<0||percent>99)throw new IllegalArgumentException("Precio o porcentaje inválido");
  return base.multiply(BigDecimal.valueOf(100-percent)).divide(BigDecimal.valueOf(100),2,RoundingMode.HALF_UP);
 }
}
