package com.example.internsearch.security;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;

class RateLimitFilterTest {

    @Test
    void loginEndpoint_allowsUpToLimit_thenBlocksWith429() throws Exception {
        RateLimitFilter filter = new RateLimitFilter();
        FilterChain noopChain = (req, res) -> { };

        MockHttpServletResponse lastResponse = null;
        for (int i = 0; i < 6; i++) { // limite = 5 pour /api/auth/login
            MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/auth/login");
            request.setRemoteAddr("127.0.0.1");
            MockHttpServletResponse response = new MockHttpServletResponse();
            filter.doFilter(request, response, noopChain);
            lastResponse = response;
        }

        assertEquals(429, lastResponse.getStatus());
    }

    @Test
    void differentIps_areTrackedSeparately() throws Exception {
        RateLimitFilter filter = new RateLimitFilter();
        FilterChain noopChain = (req, res) -> { };

        // 5 requêtes depuis une première IP : consomme toute sa limite
        for (int i = 0; i < 5; i++) {
            MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/auth/login");
            request.setRemoteAddr("10.0.0.1");
            filter.doFilter(request, new MockHttpServletResponse(), noopChain);
        }

        // Une IP différente n'est pas affectée par la limite de la première
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/auth/login");
        request.setRemoteAddr("10.0.0.2");
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, noopChain);

        assertEquals(200, response.getStatus());
    }

    @Test
    void unrelatedEndpoint_isNeverRateLimited() throws Exception {
        RateLimitFilter filter = new RateLimitFilter();
        FilterChain noopChain = (req, res) -> { };

        MockHttpServletResponse lastResponse = null;
        for (int i = 0; i < 20; i++) {
            MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/applications");
            request.setRemoteAddr("127.0.0.1");
            MockHttpServletResponse response = new MockHttpServletResponse();
            filter.doFilter(request, response, noopChain);
            lastResponse = response;
        }

        assertEquals(200, lastResponse.getStatus());
    }
}
