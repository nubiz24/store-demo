package com.gmj.store.controller;

import com.gmj.store.dto.AuthDto;
import com.gmj.store.service.AuthService;
import com.gmj.store.service.JwtService;
import com.gmj.store.web.ApiException;
import com.gmj.store.web.JwtAuthInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(AuthService authService, JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthDto.AuthResponse> register(@Valid @RequestBody AuthDto.RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(req));
    }

    @PostMapping("/login")
    public AuthDto.AuthResponse login(@Valid @RequestBody AuthDto.LoginRequest req) {
        return authService.login(req);
    }

    @GetMapping("/me")
    public AuthDto.UserView me(HttpServletRequest request) {
        Long userId = jwtService.resolveUserId(JwtAuthInterceptor.bearerToken(request));
        if (userId == null) {
            throw ApiException.unauthorized("Bạn cần đăng nhập");
        }
        return authService.me(userId);
    }
}
