package com.gmj.store.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public final class AdminDto {

    private AdminDto() {
    }

    public record LoginRequest(
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Size(max = 256) String password) {
    }

    public record Catalog(String email, List<Product> products) {
    }

    public record Product(Long id, String name, String subtitle, String imageUrl,
                          String category, BigDecimal price, int stock, boolean active) {
    }

    public record ProductUpdate(
            @NotNull @PositiveOrZero @Digits(integer = 12, fraction = 0) BigDecimal price,
            @NotNull @PositiveOrZero Integer stock,
            @NotNull Boolean active) {
    }
}
