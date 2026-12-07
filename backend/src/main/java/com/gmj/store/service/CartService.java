package com.gmj.store.service;

import com.gmj.store.dto.CartDto;
import com.gmj.store.entity.CartItem;
import com.gmj.store.entity.Product;
import com.gmj.store.entity.User;
import com.gmj.store.repository.CartItemRepository;
import com.gmj.store.repository.ProductRepository;
import com.gmj.store.web.ApiException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/** Server-side shopping cart, one cart per logged-in customer. */
@Service
public class CartService {

    private final CartItemRepository cart;
    private final ProductRepository products;
    private final AuthService authService;

    public CartService(CartItemRepository cart, ProductRepository products, AuthService authService) {
        this.cart = cart;
        this.products = products;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public CartDto.Response get(Long userId) {
        return toResponse(cart.findByUserIdOrderByIdAsc(userId));
    }

    @Transactional
    public CartDto.Response add(Long userId, Long productId, Integer quantity) {
        int qty = quantity == null ? 1 : quantity;
        if (qty < 1) {
            throw ApiException.badRequest("Số lượng phải lớn hơn 0");
        }
        User user = authService.find(userId);
        Product product = products.findById(productId)
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy sản phẩm #" + productId));
        if (!product.isActive()) {
            throw ApiException.badRequest("Sản phẩm đã ngừng kinh doanh");
        }

        CartItem item = cart.findByUserIdAndProductId(userId, productId).orElse(null);
        int newQty = (item == null ? 0 : item.getQuantity()) + qty;
        if (product.getStock() <= 0) {
            throw ApiException.badRequest("Sản phẩm tạm hết hàng");
        }
        if (newQty > product.getStock()) {
            throw ApiException.badRequest("Kho còn lại " + product.getStock() + " sản phẩm");
        }

        if (item == null) {
            item = new CartItem();
            item.setUser(user);
            item.setProduct(product);
        }
        item.setQuantity(newQty);
        cart.save(item);
        return get(userId);
    }

    @Transactional
    public CartDto.Response updateQuantity(Long userId, Long itemId, Integer quantity) {
        if (quantity == null || quantity < 1) {
            throw ApiException.badRequest("Số lượng phải lớn hơn 0");
        }
        CartItem item = cart.findById(itemId)
                .filter(i -> i.getUser().getId().equals(userId))
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy mặt hàng trong giỏ"));
        if (!item.getProduct().isActive()) {
            throw ApiException.badRequest("Sản phẩm đã ngừng kinh doanh");
        }
        if (quantity > item.getProduct().getStock()) {
            throw ApiException.badRequest("Kho còn lại " + item.getProduct().getStock() + " sản phẩm");
        }
        item.setQuantity(quantity);
        cart.save(item);
        return get(userId);
    }

    @Transactional
    public CartDto.Response remove(Long userId, Long itemId) {
        CartItem item = cart.findById(itemId)
                .filter(i -> i.getUser().getId().equals(userId))
                .orElseThrow(() -> ApiException.notFound("Không tìm thấy mặt hàng trong giỏ"));
        cart.delete(item);
        return get(userId);
    }

    @Transactional
    public void clear(Long userId) {
        cart.deleteByUserId(userId);
    }

    @Transactional(readOnly = true)
    public int count(Long userId) {
        return cart.findByUserIdOrderByIdAsc(userId).size();
    }

    private CartDto.Response toResponse(List<CartItem> items) {
        List<CartDto.Item> views = items.stream().map(i -> {
            Product p = i.getProduct();
            BigDecimal lineTotal = p.getPrice().multiply(BigDecimal.valueOf(i.getQuantity()));
            return new CartDto.Item(i.getId(), p.getId(), p.getName(), p.getPrice(), p.getImageUrl(),
                    i.getQuantity(), p.isActive() ? p.getStock() : 0, lineTotal);
        }).toList();

        BigDecimal total = views.stream().map(CartDto.Item::lineTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new CartDto.Response(views, views.size(), total);
    }
}
