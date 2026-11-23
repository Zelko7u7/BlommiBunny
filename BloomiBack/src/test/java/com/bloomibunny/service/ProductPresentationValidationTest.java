package com.bloomibunny.service;

import com.bloomibunny.dto.ProductDtos.ProductRequest;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class ProductPresentationValidationTest {
    @Test void presentationAcceptsTheNewBoundaryAndRemainsOptional() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            for (var length : new int[]{80, 81, 150}) {
                assertTrue(validator.validateValue(ProductRequest.class, "presentation", "a".repeat(length)).isEmpty());
            }
            assertTrue(validator.validateValue(ProductRequest.class, "presentation", null).isEmpty());
        }
    }

    @Test void presentationRejectsOverflowWithoutChangingTheShadeLimit() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            assertFalse(validator.validateValue(ProductRequest.class, "presentation", "a".repeat(151)).isEmpty());
            assertFalse(validator.validateValue(ProductRequest.class, "shade", "a".repeat(81)).isEmpty());
        }
    }
}
