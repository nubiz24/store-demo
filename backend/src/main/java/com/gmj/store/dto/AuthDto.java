package com.gmj.store.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

/** Request/response payloads for authentication endpoints. */
public final class AuthDto {

    private AuthDto() {
    }

    public record RegisterRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Size(min = 6, max = 64) String password) {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {
    }

    public record UserView(Long id, String fullName, String email, Instant createdAt) {
    }

    public record AuthResponse(String token, UserView user) {
    }
}
