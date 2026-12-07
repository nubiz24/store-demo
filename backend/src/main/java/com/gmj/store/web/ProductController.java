package com.gmj.store.web;

import com.gmj.store.dto.CatalogDto;
import com.gmj.store.service.ProductService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Public catalogue endpoints (no login required). */
@RestController
@RequestMapping("/api")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/products")
    public CatalogDto.PageResult<CatalogDto.ProductShort> list(
            @RequestParam(required = false, defaultValue = "") String q,
            @RequestParam(name = "categoryId", required = false) Long categoryId,
            @RequestParam(required = false, defaultValue = "default") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return productService.list(q, categoryId, sort, page, size);
    }

    @GetMapping("/products/featured")
    public List<CatalogDto.ProductShort> featured(@RequestParam(defaultValue = "6") int limit) {
        return productService.featured(limit);
    }

    @GetMapping("/products/{id}")
    public CatalogDto.ProductView detail(@PathVariable Long id) {
        return productService.detail(id);
    }

    @GetMapping("/categories")
    public List<CatalogDto.CategoryView> categories() {
        return productService.listCategories();
    }
}
