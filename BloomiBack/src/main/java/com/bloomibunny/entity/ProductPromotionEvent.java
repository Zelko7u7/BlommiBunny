package com.bloomibunny.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

/** Append-only audit, written in the same transaction as the product change. */
@Entity @Table(name="product_promotion_event")
public class ProductPromotionEvent {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
 @ManyToOne(optional=false) @JoinColumn(name="product_id") private Product product;
 @Column(nullable=false) private int previousPercent;
 @Column(nullable=false) private int newPercent;
 @Column(nullable=false,precision=14,scale=2) private BigDecimal basePrice;
 @Column(nullable=false,length=80) private String recordedBy;
 @Column(nullable=false) private Instant createdAt;
}
