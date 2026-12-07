package com.gmj.store.service;

import com.gmj.store.dto.CatalogDto;
import com.gmj.store.entity.Product;
import com.gmj.store.repository.CategoryRepository;
import com.gmj.store.repository.ProductRepository;
import com.gmj.store.web.ApiException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Read-only product catalogue queries used by the mobile app. */
@Service
public class ProductService {

    private final ProductRepository products;
    private final CategoryRepository categories;

    public ProductService(ProductRepository products, CategoryRepository categories) {
        this.products = products;
        this.categories = categories;
    }

    @Transactional(readOnly = true)
    public List<CatalogDto.CategoryView> listCategories() {
        Map<Long, Long> counts = products.findByActiveTrue().stream()
                .collect(Collectors.groupingBy(p -> p.getCategory().getId(), Collectors.counting()));
        return categories.findAll().stream()
                .filter(c -> counts.containsKey(c.getId()))
                .map(c -> new CatalogDto.CategoryView(c.getId(), c.getName(), c.getIcon(),
                        counts.get(c.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public CatalogDto.PageResult<CatalogDto.ProductShort> list(String q, Long categoryId, String sort, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), clampSize(size), toSort(sort));
        Page<Product> result = products.search(q == null ? "" : q.trim(), categoryId, pageable);
        List<CatalogDto.ProductShort> items = result.getContent().stream().map(this::toShort).toList();
        return new CatalogDto.PageResult<>(items, result.getNumber(), result.getSize(),
                result.getTotalElements(), result.getTotalPages(), result.isLast());
    }

    @Transactional(readOnly = true)
    public CatalogDto.ProductView detail(Long id) {
        Product p = products.findById(id).orElseThrow(() -> ApiException.notFound("Không tìm thấy sản phẩm #" + id));
        return toDetail(p);
    }

    @Transactional(readOnly = true)
    public List<CatalogDto.ProductShort> featured(int limit) {
        return products.findByActiveTrue().stream()
                .sorted((a, b) -> b.getPrice().compareTo(a.getPrice()))
                .limit(clampSize(limit))
                .map(this::toShort)
                .toList();
    }

    private Sort toSort(String sort) {
        if (sort == null) {
            return Sort.by(Sort.Direction.ASC, "id");
        }
        return switch (sort) {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "price");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "price");
            case "name_asc" -> Sort.by(Sort.Direction.ASC, "name");
            case "rating_desc" -> Sort.by(Sort.Direction.DESC, "rating");
            default -> Sort.by(Sort.Direction.ASC, "id");
        };
    }

    private int clampSize(int size) {
        return Math.min(Math.max(size, 1), 50);
    }

    private CatalogDto.CategoryView toCategory(Product p) {
        var c = p.getCategory();
        return new CatalogDto.CategoryView(c.getId(), c.getName(), c.getIcon(), 0);
    }

    private CatalogDto.ProductShort toShort(Product p) {
        return new CatalogDto.ProductShort(p.getId(), p.getName(), p.getSubtitle(), p.getPrice(),
                p.getImageUrl(), p.getBadge(), p.getRating(), p.getStock(), toCategory(p));
    }

    private CatalogDto.ProductView toDetail(Product p) {
        return new CatalogDto.ProductView(p.getId(), p.getName(), p.getSubtitle(), p.getDescription(),
                p.getPrice(), p.isActive() ? p.getStock() : 0, p.getImageUrl(), p.getBadge(), p.getRating(), toCategory(p));
    }
}
