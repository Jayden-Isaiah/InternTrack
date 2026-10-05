package com.example.internsearch.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Limiteur de débit simple, entièrement en mémoire — aucune dépendance externe
 * (pas de Bucket4j, pas de Redis). Fenêtre fixe d'une minute, par IP + endpoint.
 *
 * Limite volontaire : si tu déploies plusieurs instances derrière un load
 * balancer, chaque instance a sa propre mémoire, donc la vraie limite globale
 * sera (limite x nombre d'instances). Pour une seule instance (largement
 * suffisant pour un projet étudiant / petit déploiement), c'est correct.
 * Pour scaler plus tard, il faudrait déplacer les compteurs vers Redis.
 */
@Component
public class RateLimitFilter extends OncePerRequestFilter {

    private static final long WINDOW_MS = 60_000; // fenêtre d'une minute

    private static final Map<String, Integer> LIMITS = Map.of(
            "/api/auth/login", 5,
            "/api/auth/register", 3,
            "/api/auth/refresh", 10
    );

    private final Map<String, Window> buckets = new ConcurrentHashMap<>();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                     HttpServletResponse response,
                                     FilterChain filterChain) throws ServletException, IOException {

        String path = request.getRequestURI();
        Integer limit = LIMITS.get(path);

        if (limit == null) {
            filterChain.doFilter(request, response);
            return;
        }

        String key = clientIp(request) + ":" + path;
        Window window = buckets.computeIfAbsent(key, k -> new Window());
        window.resetIfExpired();

        if (window.count.incrementAndGet() > limit) {
            response.setStatus(429); // Too Many Requests
            response.setContentType("application/json");
            response.getWriter().write("{\"message\":\"Trop de tentatives, réessaie dans une minute\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }

    private String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    private static class Window {
        private final AtomicInteger count = new AtomicInteger(0);
        private volatile long windowStart = System.currentTimeMillis();

        synchronized void resetIfExpired() {
            if (System.currentTimeMillis() - windowStart > WINDOW_MS) {
                windowStart = System.currentTimeMillis();
                count.set(0);
            }
        }
    }
}