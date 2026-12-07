package com.gmj.store.dto;

import java.time.Instant;
import java.util.Map;

/** Standard error body returned by the API. */
public record ApiError(Instant timestamp, int status, String error, String message, Map<String, String> fieldErrors) {

    public static ApiError of(int status, String error, String message) {
        return new ApiError(Instant.now(), status, error, message, Map.of());
    }

    public static ApiError of(int status, String error, String message, Map<String, String> fieldErrors) {
        return new ApiError(Instant.now(), status, error, message, fieldErrors == null ? Map.of() : fieldErrors);
    }
}
