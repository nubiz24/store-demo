package com.gmj.store.web;

import com.gmj.store.service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;

/**
 * Reads {@code Authorization: Bearer <jwt>} and stores the resolved user id as the
 * {@link #ATTR_USER_ID} request attribute. Protected routes reject anonymous calls.
 */
@Component
public class JwtAuthInterceptor implements HandlerInterceptor {

    public static final String ATTR_USER_ID = "gmj.userId";

    private final JwtService jwtService;

    public JwtAuthInterceptor(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws IOException {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        Long userId = jwtService.resolveUserId(bearerToken(request));
        if (userId == null) {
            response.setStatus(HttpStatus.UNAUTHORIZED.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write("{\"timestamp\":\"" + java.time.Instant.now()
                    + "\",\"status\":401,\"error\":\"UNAUTHORIZED\","
                    + "\"message\":\"Bạn cần đăng nhập để thực hiện thao tác này\",\"fieldErrors\":{}}");
            return false;
        }
        request.setAttribute(ATTR_USER_ID, userId);
        return true;
    }

    public static String bearerToken(HttpServletRequest request) {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return header.substring(7).trim();
        }
        return null;
    }

    public static Long currentUserId(HttpServletRequest request) {
        Object value = request.getAttribute(ATTR_USER_ID);
        return value instanceof Long id ? id : null;
    }
}
