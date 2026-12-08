package com.gmj.store.web;

import com.gmj.store.config.AppProperties;
import com.gmj.store.dto.AdminDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

/** Uses a browser session for the configured administrator, separate from customer JWTs. */
@Component
public class AdminSession implements HandlerInterceptor {

    private static final String ADMIN_EMAIL = AdminSession.class.getName() + ".email";
    private final AppProperties.Admin config;

    public AdminSession(AppProperties props) {
        this.config = props.getAdmin();
    }

    public void login(HttpServletRequest request, AdminDto.LoginRequest login) {
        if (config.getPassword() == null || config.getPassword().isBlank()) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "Chưa cấu hình mật khẩu quản trị.");
        }
        boolean passwordMatches = MessageDigest.isEqual(config.getPassword().getBytes(StandardCharsets.UTF_8),
                login.password().getBytes(StandardCharsets.UTF_8));
        if (!passwordMatches || !login.email().equalsIgnoreCase(config.getEmail())) {
            throw ApiException.unauthorized("Email hoặc mật khẩu quản trị không đúng.");
        }
        HttpSession session = request.getSession();
        request.changeSessionId();
        session.setAttribute(ADMIN_EMAIL, config.getEmail());
    }

    public String email(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        return session == null ? null : (String) session.getAttribute(ADMIN_EMAIL);
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-store");
        if (email(request) == null) {
            throw ApiException.unauthorized("Bạn cần đăng nhập quản trị.");
        }
        return true;
    }
}
