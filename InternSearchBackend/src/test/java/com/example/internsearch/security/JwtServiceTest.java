package com.example.internsearch.security;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.User;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", "testSecretKeyForJUnitTestsOnlyNotForProduction123456");
        ReflectionTestUtils.setField(jwtService, "expirationMs", 3600000L);
        ReflectionTestUtils.setField(jwtService, "refreshExpirationMs", 7200000L);
    }

    @Test
    void generateToken_thenExtractUsername_returnsOriginalEmail() {
        var userDetails = new User("test@example.com", "password", List.of());

        String token = jwtService.generateToken(userDetails);

        assertNotNull(token);
        assertEquals("test@example.com", jwtService.extractUsername(token));
    }

    @Test
    void isTokenValid_withMatchingUser_returnsTrue() {
        var userDetails = new User("test@example.com", "password", List.of());
        String token = jwtService.generateToken(userDetails);

        assertTrue(jwtService.isTokenValid(token, userDetails));
    }

    @Test
    void isTokenValid_withDifferentUser_returnsFalse() {
        var owner = new User("owner@example.com", "password", List.of());
        var other = new User("other@example.com", "password", List.of());
        String token = jwtService.generateToken(owner);

        assertFalse(jwtService.isTokenValid(token, other));
    }

    @Test
    void generateToken_isNotFlaggedAsRefreshToken() {
        var userDetails = new User("test@example.com", "password", List.of());
        String accessToken = jwtService.generateToken(userDetails);

        assertFalse(jwtService.isRefreshToken(accessToken));
    }

    @Test
    void generateRefreshToken_isFlaggedAsRefreshToken() {
        var userDetails = new User("test@example.com", "password", List.of());
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        assertTrue(jwtService.isRefreshToken(refreshToken));
        assertEquals("test@example.com", jwtService.extractUsername(refreshToken));
    }
}
