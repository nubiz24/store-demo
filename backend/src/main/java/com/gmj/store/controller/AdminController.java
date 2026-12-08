package com.gmj.store.controller;

import com.gmj.store.dto.AdminDto;
import com.gmj.store.service.AdminCatalogService;
import com.gmj.store.web.AdminSession;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminSession session;
    private final AdminCatalogService catalog;

    public AdminController(AdminSession session, AdminCatalogService catalog) {
        this.session = session;
        this.catalog = catalog;
    }

    @PostMapping("/login")
    public ResponseEntity<Void> login(HttpServletRequest request, @Valid @RequestBody AdminDto.LoginRequest login) {
        session.login(request, login);
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }

    @DeleteMapping("/session")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        request.getSession(false).invalidate();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/catalog")
    public AdminDto.Catalog catalog(HttpServletRequest request) {
        return new AdminDto.Catalog(session.email(request), catalog.list());
    }

    @PatchMapping("/products/{id}")
    public AdminDto.Product update(@PathVariable Long id, @Valid @RequestBody AdminDto.ProductUpdate update) {
        return catalog.update(id, update);
    }
}
