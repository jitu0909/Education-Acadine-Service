package com.acadine.education.auth;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtTokenProviderTest {

    @Test
    void usesFallbackWhenSecretBlank() {
        byte[] bytes = JwtTokenProvider.resolveSecretBytes("   ");
        assertTrue(bytes.length >= 32);
    }

    @Test
    void rejectsShortSecret() {
        assertThrows(IllegalStateException.class, () -> JwtTokenProvider.resolveSecretBytes("too-short"));
    }

    @Test
    void acceptsLongSecret() {
        assertDoesNotThrow(() -> JwtTokenProvider.resolveSecretBytes(
            "render-production-jwt-secret-must-be-at-least-32-bytes"));
    }
}
