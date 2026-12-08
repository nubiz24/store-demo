package com.gmj.store.service;

import com.gmj.store.dto.AdminDto;
import com.gmj.store.entity.Product;
import com.gmj.store.repository.ProductRepository;
import com.gmj.store.web.ApiException;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminCatalogService {

    private final ProductRepository products;

    public AdminCatalogService(ProductRepository products) {
        this.products = products;
    }

    @Transactional(readOnly = true)
    public List<AdminDto.Product> list() {
        return products.findAll(Sort.by("id")).stream().map(this::toView).toList();
    }

    @Transactional
    public AdminDto.Product update(Long id, AdminDto.ProductUpdate update) {
        Product product = products.findById(id)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy sản phẩm #" + id));
        product.setPrice(update.price());
        product.setStock(update.stock());
        product.setActive(update.active());
        return toView(product);
    }

    private AdminDto.Product toView(Product product) {
        return new AdminDto.Product(product.getId(), product.getName(), product.getSubtitle(),
                product.getImageUrl(), product.getCategory().getName(), product.getPrice(),
                product.getStock(), product.isActive());
    }
}
