package com.gmj.store.controller;

import com.gmj.store.dto.CartDto;
import com.gmj.store.service.CartService;
import com.gmj.store.web.JwtAuthInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Shopping cart endpoints. All routes are guarded by {@link JwtAuthInterceptor},
 * so the authenticated user id is always present on the request.
 */
@RestController
@RequestMapping("/api/cart")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    public CartDto.Response view(HttpServletRequest request) {
        return cartService.get(JwtAuthInterceptor.currentUserId(request));
    }

    @GetMapping("/count")
    public ResponseEntity<?> count(HttpServletRequest request) {
        return ResponseEntity.ok(java.util.Map.of("count", cartService.count(JwtAuthInterceptor.currentUserId(request))));
    }

    @PostMapping("/items")
    public ResponseEntity<CartDto.Response> add(@Valid @RequestBody CartDto.AddRequest req, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cartService.add(JwtAuthInterceptor.currentUserId(request), req.productId(), req.quantity()));
    }

    @PutMapping("/items/{itemId}")
    public CartDto.Response update(@PathVariable Long itemId,
                                   @Valid @RequestBody CartDto.UpdateRequest req,
                                   HttpServletRequest request) {
        return cartService.updateQuantity(JwtAuthInterceptor.currentUserId(request), itemId, req.quantity());
    }

    @DeleteMapping("/items/{itemId}")
    public CartDto.Response remove(@PathVariable Long itemId, HttpServletRequest request) {
        return cartService.remove(JwtAuthInterceptor.currentUserId(request), itemId);
    }

    @DeleteMapping
    public ResponseEntity<Void> clear(HttpServletRequest request) {
        cartService.clear(JwtAuthInterceptor.currentUserId(request));
        return ResponseEntity.noContent().build();
    }
}
