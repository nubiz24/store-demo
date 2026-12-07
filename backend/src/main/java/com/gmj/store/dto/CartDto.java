package com.gmj.store.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

/** Payloads for the authenticated shopping cart. */
public final class CartDto {

    private CartDto() {
    }

    public record AddRequest(@NotNull Long productId, @Min(1) @Max(99) Integer quantity) {
    }

    public record UpdateRequest(@Min(1) @Max(99) @NotNull Integer quantity) {
    }

    public record Item(
            Long id,
            Long productId,
            String name,
            BigDecimal price,
            String imageUrl,
            int quantity,
            int stock,
            BigDecimal lineTotal) {
    }

    public record Response(List<Item> items, int itemCount, BigDecimal totalAmount) {
    }
}
