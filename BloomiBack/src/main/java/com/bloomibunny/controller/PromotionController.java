package com.bloomibunny.controller;

import com.bloomibunny.dto.ProductDtos.ProductResponse;
import com.bloomibunny.dto.PromotionDtos.BulkChange;
import com.bloomibunny.dto.PromotionDtos.BulkResult;
import com.bloomibunny.service.PromotionService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/promotions")
public class PromotionController {
 private final PromotionService service;
 public PromotionController(PromotionService service){this.service=service;}
 public record Change(@NotNull @Min(0) @Max(99) Integer percent,@NotNull @Min(0) Long expectedVersion){}
 @PutMapping("/{id}") public ProductResponse change(@PathVariable Long id,@Valid @RequestBody Change request,Principal actor){
  return service.change(id,request.percent(),request.expectedVersion(),actor.getName());
 }
 @PostMapping("/bulk") public BulkResult changeMany(@Valid @RequestBody BulkChange request,Principal actor){
  return new BulkResult(service.changeMany(request.percent(),request.products(),actor.getName()));
 }
}
