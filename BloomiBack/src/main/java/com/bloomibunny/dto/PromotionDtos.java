package com.bloomibunny.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public final class PromotionDtos {
 private PromotionDtos(){}
 public record ProductVersion(@NotNull @Min(1) Long productId,@NotNull @Min(0) Long expectedVersion){}
 public record BulkChange(@NotNull @Min(0) @Max(99) Integer percent,@NotEmpty @Size(max=500) List<@NotNull @Valid ProductVersion> products){}
 public record BulkResult(int updatedCount){}
}
