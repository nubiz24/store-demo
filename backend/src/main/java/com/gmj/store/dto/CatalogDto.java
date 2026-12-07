package com.gmj.store.dto;

import java.math.BigDecimal;
import java.util.List;

/** Payloads for category / product browsing endpoints. */
public final class CatalogDto {

    private CatalogDto() {
    }

    public record CategoryView(Long id, String name, String icon, long productCount) {
    }

    public record ProductView(
            Long id,
            String name,
            String subtitle,
            String description,
            BigDecimal price,
            int stock,
            String imageUrl,
            String badge,
            BigDecimal rating,
            CategoryView category) {
    }

    public record ProductShort(
            Long id,
            String name,
            String subtitle,
            BigDecimal price,
            String imageUrl,
            String badge,
            BigDecimal rating,
            int stock,
            CategoryView category) {
    }

    public record PageResult<T>(
            List<T> items,
            int page,
            int size,
            long totalElements,
            int totalPages,
            boolean last) {
    }
}
