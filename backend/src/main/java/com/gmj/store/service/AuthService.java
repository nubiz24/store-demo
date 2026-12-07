package com.gmj.store.service;

import com.gmj.store.dto.AuthDto;
import com.gmj.store.entity.User;
import com.gmj.store.repository.UserRepository;
import com.gmj.store.web.ApiException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/** Handles customer registration and login. */
@Service
public class AuthService {

    private final UserRepository users;
    private final JwtService jwtService;
    private final PasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository users, JwtService jwtService) {
        this.users = users;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthDto.AuthResponse register(AuthDto.RegisterRequest req) {
        String email = normalize(req.email());
        if (users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("Email này đã được đăng ký, bạn thử email khác nhé");
        }
        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setPasswordHash(encoder.encode(req.password()));
        user = users.save(user);
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthDto.AuthResponse login(AuthDto.LoginRequest req) {
        User user = users.findByEmailIgnoreCase(normalize(req.email()))
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> ApiException.unauthorized("Email hoặc mật khẩu không đúng"));
        return toResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthDto.UserView me(Long userId) {
        return toView(find(userId));
    }

    @Transactional(readOnly = true)
    public User find(Long userId) {
        return users.findById(userId).orElseThrow(() -> ApiException.unauthorized("Phiên đăng nhập không hợp lệ"));
    }

    private AuthDto.AuthResponse toResponse(User user) {
        String token = jwtService.issue(user.getId(), user.getEmail());
        return new AuthDto.AuthResponse(token, toView(user));
    }

    private AuthDto.UserView toView(User user) {
        return new AuthDto.UserView(user.getId(), user.getFullName(), user.getEmail(), user.getCreatedAt());
    }

    private String normalize(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }
}
